import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true },
  transaction_uuid: { type: String, required: true, unique: true },
  amount: { type: Number, required: true }, // Ensure Number
  productName: { type: String, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  method: { type: String, enum: ['esewa', 'stripe'], required: true },
  status: {
    type: String,
    enum: ['initiated', 'success', 'failed'], // Added 'failed'
    default: 'initiated',
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Transaction', transactionSchema);