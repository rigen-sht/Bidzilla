// index.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from "cookie-parser";
import crypto from 'crypto';
import { connectDB } from './connection.js';
import auctionRouter from './routes/auction.js';
import { secureRoute } from './middleware/auth.js';
import userAuthRouter from './routes/userAuth.js';
import userRouter from './routes/user.js';
import contactRouter from "./routes/contact.js";
import adminRouter from './routes/admin.js';

dotenv.config();

const port = process.env.PORT || 4000;
const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(cors({
    origin: process.env.ORIGIN,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
}));

// Connect to MongoDB
connectDB();

// --- Existing routes ---
app.get('/', async (req, res) => {
    res.json({ msg: 'Welcome to Online Auction System API' });
});

app.use('/auth', userAuthRouter);
app.use('/user', secureRoute, userRouter);
app.use('/auction', secureRoute, auctionRouter);
app.use('/contact', contactRouter);
app.use('/admin', secureRoute, adminRouter);

// --- eSewa Payment route ---
const SECRET_KEY = '8gBm/:&EnhH.1/q'; // eSewa test key

app.get('/api/payment/generate-signature', (req, res) => {
    const total_amount = '1000';
    const transaction_uuid = 'txn_' + Date.now(); // Unique ID
    const product_code = 'EPAYTEST';

    const signed_field_names = 'total_amount,transaction_uuid,product_code';
    const dataToSign = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;

    // Generate HMAC-SHA256 signature
    const hmac = crypto.createHmac('sha256', SECRET_KEY);
    hmac.update(dataToSign);
    const signature = hmac.digest('base64');

    console.log('🔐 Data to Sign:', dataToSign);
    console.log('🔏 Signature:', signature);

    res.json({
        amount: total_amount,
        total_amount,
        transaction_uuid,
        product_code,
        product_service_charge: '0',
        product_delivery_charge: '0',
        success_url: 'http://localhost:5173/success', // React frontend success route
        failure_url: 'http://localhost:5173/failure', // React frontend failure route
        signed_field_names,
        signature
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
