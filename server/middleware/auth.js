import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import User from '../models/user.js'; // Import User model

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

export const secureRoute = async (req, res, next) => {
  // Check for token in cookies OR Authorization header
  const token = req.cookies.auth_token || req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    console.error('No token provided');
    return res.status(401).json({ error: 'Unauthorized - No token provided' });
  }

  try {
    const decode = jwt.verify(token, JWT_SECRET);

    // Fetch user from database using decoded ID
    const user = await User.findById(decode.id || decode._id || decode.userId);
    if (!user) {
      console.error('User not found for ID:', decode.id || decode._id || decode.userId);
      return res.status(401).json({ error: 'Invalid token - User not found' });
    }

    req.user = user; // Set req.user to full User document
    next();
  } catch (error) {
    console.error('Auth error:', error.message, error.stack);
    return res.status(401).json({ error: 'Invalid or expired token', details: error.message });
  }
};