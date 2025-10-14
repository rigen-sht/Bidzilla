import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import { createServer } from 'http';
import { Server } from 'socket.io';
import Stripe from 'stripe';
import { connectDB } from './connection.js';
import auctionRouter from './routes/auction.js';
import { secureRoute } from './middleware/auth.js';
import userAuthRouter from './routes/userAuth.js';
import userRouter from './routes/user.js';
import contactRouter from './routes/contact.js';
import adminRouter from './routes/admin.js';
import paymentRouter from './routes/payment.js'; // ✅ Use ES Module import
import cron from 'node-cron';
import Product from './models/product.js';

dotenv.config();

const port = process.env.PORT || 4000;
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  },
});

app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: process.env.ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  })
);

// Connect to MongoDB
connectDB();

// Routes
app.get('/', async (req, res) => {
  res.json({ msg: 'Welcome to Online Auction System API' });
});

app.use('/auth', userAuthRouter);
app.use('/user', secureRoute, userRouter);
app.use('/auction', secureRoute, auctionRouter);
app.use('/contact', contactRouter);
app.use('/admin', secureRoute, adminRouter);
app.use('/api/payment', paymentRouter); // ✅ Mount payment routes

// eSewa Signature Generation (Temporary - Move to paymentRouter)
const SECRET_KEY = '8gBm/:&EnhH.1/q'; // Move to .env for production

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
    success_url: `${process.env.ORIGIN}/success`,
    failure_url: `${process.env.ORIGIN}/failure`,
    signed_field_names,
    signature,
  });
});

// CRON Job: Auto-announce winner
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

// Socket.IO setup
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

// Start server
httpServer.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});