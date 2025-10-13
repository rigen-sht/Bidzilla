// index.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import { createServer } from 'http';
import { Server } from 'socket.io';
import Stripe from 'stripe';
import cron from 'node-cron';

import { connectDB } from './connection.js';
import auctionRouter from './routes/auction.js';
import { secureRoute } from './middleware/auth.js';
import userAuthRouter from './routes/userAuth.js';
import userRouter from './routes/user.js';
import contactRouter from './routes/contact.js';
import adminRouter from './routes/admin.js';
import Product from './models/product.js';
import paymentRoutes from './routes/payment.js';

dotenv.config();

const port = process.env.PORT || 3000;
const app = express();
const httpServer = createServer(app);

// ✅ MIDDLEWARES
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// ✅ SOCKET.IO SETUP
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  },
});

// ✅ CONNECT DATABASE
connectDB();

// ✅ ROUTES
app.get('/', (req, res) => {
  res.json({ msg: 'Welcome to Online Auction System API' });
});

app.use('/auth', userAuthRouter);
app.use('/user', secureRoute, userRouter);
app.use('/auction', secureRoute, auctionRouter);
app.use('/contact', contactRouter);
app.use('/admin', secureRoute, adminRouter);
app.use('/api/payment', paymentRoutes); // eSewa routes

// ✅ eSewa Signature Generator (for debugging)
const SECRET_KEY = '8gBm/:&EnhH.1/q'; // test key
app.get('/api/payment/generate-signature', (req, res) => {
  const total_amount = '1000';
  const transaction_uuid = 'txn_' + Date.now();
  const product_code = 'EPAYTEST';

  const signed_field_names = 'total_amount,transaction_uuid,product_code';
  const dataToSign = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;

  const hmac = crypto.createHmac('sha256', SECRET_KEY);
  hmac.update(dataToSign);
  const signature = hmac.digest('base64');

  res.json({
    amount: total_amount,
    total_amount,
    transaction_uuid,
    product_code,
    product_service_charge: '0',
    product_delivery_charge: '0',
    success_url: 'http://localhost:5173/success',
    failure_url: 'http://localhost:5173/failure',
    signed_field_names,
    signature,
  });
});

// ✅ STRIPE Example (optional, keep if needed)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
app.post('/api/stripe/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
    });
    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ CRON JOB — Auto announce winner
cron.schedule('* * * * *', async () => {
  console.log('⏳ Checking for ended auctions...');
  const now = new Date();

  const endedAuctions = await Product.find({
    itemEndDate: { $lte: now },
    winner: null,
    bids: { $ne: [] },
  }).populate('bids.bidder');

  for (let auction of endedAuctions) {
    const highestBid = auction.bids.reduce((max, bid) =>
      bid.bidAmount > max.bidAmount ? bid : max
    );
    auction.winner = highestBid.bidder._id;
    auction.isSold = true;
    await auction.save();

    io.emit('winner-announced', {
      itemName: auction.itemName,
      winner: auction.winner,
      amount: highestBid.bidAmount,
    });

    console.log(`🏆 Winner announced for ${auction.itemName}: ${auction.winner}`);
  }
});

// ✅ SOCKET.IO EVENTS
io.on('connection', (socket) => {
  console.log('🟢 Client connected:', socket.id);

  socket.on('new-bid', (data) => {
    console.log('💰 New Bid:', data);
    io.emit('bid-update', data);
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
  });
});

// ✅ START SERVER
httpServer.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
