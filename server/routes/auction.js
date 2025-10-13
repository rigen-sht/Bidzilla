import express from 'express';

import upload from '../middleware/multer.js';
import { createAuction, showAuction, auctionById, placeBid, dashboardData, myAuction, getAuctionWinner } from '../controllers/auction.controller.js';


const auctionRouter = express.Router();

auctionRouter
    .get('/stats', dashboardData)

auctionRouter
    .get('/', showAuction)
    .post('/', upload.single('itemPhoto'), createAuction);

auctionRouter
.get("/myauction", myAuction)

auctionRouter
    .get('/:id', auctionById)
    .post('/:id', placeBid)

auctionRouter
    .get('/:id/winner', getAuctionWinner) // <-- Add this line

export default auctionRouter;