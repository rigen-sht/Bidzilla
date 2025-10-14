import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import Stripe from 'stripe';
import Transaction from '../models/transaction.js';
import Product from '../models/product.js';
import { secureRoute } from '../middleware/auth.js';
import mongoose from 'mongoose';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// Stripe endpoint
router.post('/create-payment-intent', secureRoute, async (req, res) => {
  try {
    const { amount } = req.body;
    console.log('Stripe request:', { amount, userId: req.user?._id });
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      console.error('Invalid amount:', amount);
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Number(amount) * 100,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
    });
    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Stripe Error:', err.message, err.stack);
    res.status(500).json({ error: 'Stripe payment initiation failed', details: err.message });
  }
});

// eSewa initiate endpoint
router.post('/initiate-esewa', secureRoute, async (req, res) => {
  console.log('eSewa request received:', {
    body: req.body,
    userId: req.user?._id,
    user: req.user,
  });

  try {
    const { amount, productName, transactionId } = req.body;
    const userId = req.user?._id;

    // Validate inputs
    if (!amount || !productName || !transactionId) {
      console.error('Missing required fields:', { amount, productName, transactionId });
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      console.error('Invalid amount:', amount);
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }

    if (!userId) {
      console.error('No user ID from auth middleware');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Extract and validate itemId
    const itemIdParts = transactionId.split('-');
    if (itemIdParts.length < 2) {
      console.error('Invalid transactionId format:', transactionId);
      return res.status(400).json({ error: 'Invalid transaction ID format' });
    }
    const itemId = itemIdParts[1];
    console.log('Extracted itemId:', itemId);

    if (!mongoose.isValidObjectId(itemId)) {
      console.error('Invalid MongoDB ObjectId:', itemId);
      return res.status(400).json({ error: 'Invalid auction item ID' });
    }

    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB not connected:', mongoose.connection.readyState);
      return res.status(500).json({ error: 'Database connection error' });
    }

    // Fetch product
    console.log('Fetching product by ID:', itemId);
    const product = await Product.findById(itemId);
    if (!product) {
      console.error('Product not found for ID:', itemId);
      return res.status(404).json({ error: 'Auction item not found' });
    }
    console.log('Product found:', { itemName: product.itemName, winner: product.winner });

    // Validate winner
    if (!product.winner) {
      console.error('No winner set for product:', itemId);
      return res.status(403).json({ error: 'No winner assigned for this auction' });
    }
    if (product.winner.toString() !== userId.toString()) {
      console.error('User not winner:', { userId, winner: product.winner });
      return res.status(403).json({ error: 'Only the auction winner can initiate payment' });
    }

    // eSewa config
    console.log('Creating eSewa config');
    const transaction_uuid = `txn_${Date.now()}_${uuidv4()}`;
    console.log('Generated transaction_uuid:', transaction_uuid);

    const esewaConfig = {
      amount: parsedAmount.toString(),
      tax_amount: '0',
      total_amount: parsedAmount.toString(),
      transaction_uuid,
      product_code: process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST',
      product_service_charge: '0',
      product_delivery_charge: '0',
      success_url: `${process.env.ORIGIN}/success?method=esewa&txAmt=${parsedAmount}&transaction_uuid=${transaction_uuid}`,
      failure_url: `${process.env.ORIGIN}/failure?method=esewa&transaction_uuid=${transaction_uuid}`,
      signed_field_names: 'total_amount,transaction_uuid,product_code',
    };

    // Generate signature
    console.log('Generating eSewa signature');
    const dataToSign = `total_amount=${esewaConfig.total_amount},transaction_uuid=${esewaConfig.transaction_uuid},product_code=${esewaConfig.product_code}`;
    const hmac = crypto.createHmac('sha256', process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q');
    hmac.update(dataToSign);
    const signature = hmac.digest('base64');
    console.log('Signature generated:', signature);

    // Save transaction
    console.log('Saving transaction to MongoDB:', {
      transactionId,
      transaction_uuid,
      amount: parsedAmount,
      productName,
      method: 'esewa',
      status: 'initiated',
      userId,
    });
    try {
      const transaction = await new Transaction({
        transactionId,
        transaction_uuid,
        amount: parsedAmount, // Ensure number
        productName,
        method: 'esewa',
        status: 'initiated',
        userId,
      }).save();
      console.log('Transaction saved successfully:', { id: transaction._id, transaction_uuid });

      // Verify transaction was saved
      const savedTransaction = await Transaction.findOne({ transaction_uuid });
      if (!savedTransaction) {
        console.error('Transaction not found after save:', transaction_uuid);
        return res.status(500).json({ error: 'Failed to verify saved transaction' });
      }
    } catch (dbErr) {
      console.error('Failed to save transaction:', dbErr.message, dbErr.stack);
      return res.status(500).json({
        error: 'Failed to save transaction',
        details: dbErr.message,
      });
    }

    res.json({
      amount: parsedAmount,
      esewaConfig: {
        ...esewaConfig,
        signature,
        product_service_charge: Number(esewaConfig.product_service_charge),
        product_delivery_charge: Number(esewaConfig.product_delivery_charge),
        tax_amount: Number(esewaConfig.tax_amount),
        total_amount: Number(esewaConfig.total_amount),
      },
    });
  } catch (err) {
    console.error('eSewa Payment Error:', err.message, err.stack);
    res.status(500).json({
      error: 'Error creating payment session',
      details: err.message,
    });
  }
});

// eSewa verify endpoint
router.post('/verify-esewa', secureRoute, async (req, res) => {
  console.log('Verify eSewa request:', {
    body: req.body,
    userId: req.user?._id,
    user: req.user,
  });
  try {
    let { transaction_uuid } = req.body;
    if (!transaction_uuid) {
      console.error('Missing transaction_uuid');
      return res.status(400).json({ error: 'Missing transaction_uuid' });
    }

    // Clean transaction_uuid
    const cleanUuidMatch = transaction_uuid.match(/^txn_\d+_[a-f0-9-]+/);
    transaction_uuid = cleanUuidMatch ? cleanUuidMatch[0] : transaction_uuid;
    console.log('Cleaned transaction_uuid in backend:', transaction_uuid);

    if (!transaction_uuid.startsWith('txn_') || transaction_uuid.includes('?')) {
      console.error('Invalid transaction_uuid format after cleaning:', transaction_uuid);
      return res.status(400).json({ error: 'Invalid transaction UUID format' });
    }

    console.log('Searching for transaction:', { transaction_uuid, userId: req.user._id });
    const transaction = await Transaction.findOne({
      transaction_uuid,
      userId: req.user._id,
    });

    if (!transaction) {
      console.error('Transaction not found or unauthorized:', {
        transaction_uuid,
        userId: req.user._id,
      });
      const transactionCheck = await Transaction.findOne({ transaction_uuid });
      console.log('Transaction exists without userId check:', transactionCheck);
      if (transactionCheck) {
        console.error('User ID mismatch:', {
          expectedUserId: req.user._id,
          storedUserId: transactionCheck.userId,
        });
      }
      return res.status(404).json({
        error: 'Transaction not found or unauthorized',
        details: transactionCheck ? 'User ID mismatch' : 'Transaction not found in database',
      });
    }

    console.log('Transaction found:', { id: transaction._id, transaction_uuid });
    const updatedTransaction = await Transaction.findOneAndUpdate(
      { transaction_uuid, userId: req.user._id },
      { status: 'success' },
      { new: true }
    );

    const itemId = transaction.transactionId.split('-')[1];
    if (!mongoose.isValidObjectId(itemId)) {
      console.error('Invalid itemId for update:', itemId);
      return res.status(400).json({ error: 'Invalid item ID for product update' });
    }

    await Product.findByIdAndUpdate(itemId, { isPaid: true });
    console.log('Product updated as paid:', itemId);

    res.json({ status: 'verified' });
  } catch (err) {
    console.error('Verification error:', err.message, err.stack);
    res.status(500).json({ error: 'Verification failed', details: err.message });
  }
});

// New endpoint for eSewa failure
router.post('/fail-esewa', secureRoute, async (req, res) => {
  console.log('eSewa failure request:', {
    body: req.body,
    userId: req.user?._id,
    user: req.user,
  });
  try {
    let { transaction_uuid } = req.body;
    if (!transaction_uuid) {
      console.error('Missing transaction_uuid');
      return res.status(400).json({ error: 'Missing transaction_uuid' });
    }

    // Clean transaction_uuid
    const cleanUuidMatch = transaction_uuid.match(/^txn_\d+_[a-f0-9-]+/);
    transaction_uuid = cleanUuidMatch ? cleanUuidMatch[0] : transaction_uuid;
    console.log('Cleaned transaction_uuid in backend:', transaction_uuid);

    if (!transaction_uuid.startsWith('txn_') || transaction_uuid.includes('?')) {
      console.error('Invalid transaction_uuid format after cleaning:', transaction_uuid);
      return res.status(400).json({ error: 'Invalid transaction UUID format' });
    }

    console.log('Searching for transaction:', { transaction_uuid, userId: req.user._id });
    const transaction = await Transaction.findOne({
      transaction_uuid,
      userId: req.user._id,
    });

    if (!transaction) {
      console.error('Transaction not found or unauthorized:', {
        transaction_uuid,
        userId: req.user._id,
      });
      const transactionCheck = await Transaction.findOne({ transaction_uuid });
      console.log('Transaction exists without userId check:', transactionCheck);
      return res.status(404).json({
        error: 'Transaction not found or unauthorized',
        details: transactionCheck ? 'User ID mismatch' : 'Transaction not found in database',
      });
    }

    console.log('Transaction found:', { id: transaction._id, transaction_uuid });
    await Transaction.findOneAndUpdate(
      { transaction_uuid, userId: req.user._id },
      { status: 'failed' },
      { new: true }
    );
    console.log('Transaction updated as failed:', transaction_uuid);

    res.json({ message: 'Payment failure recorded' });
  } catch (err) {
    console.error('Failure error:', err.message, err.stack);
    res.status(500).json({ error: 'Failure processing failed', details: err.message });
  }
});

export default router;