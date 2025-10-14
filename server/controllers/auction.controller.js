import uploadImage from '../services/cloudinaryService.js';
import Product from '../models/product.js';
import mongoose from "mongoose"

import User from "../models/user.js";



export const createAuction = async (req, res) => {
    try {
        const { itemName, startingPrice, itemDescription, itemCategory, itemStartDate, itemEndDate } = req.body;
        let imageUrl = '';

        if (req.file) {
            try {
                imageUrl = await uploadImage(req.file);
            } catch (error) {
                return res.status(500).json({ message: 'Error uploading image to Cloudinary', error: error.message });
            }
        }

        const start = itemStartDate ? new Date(itemStartDate) : new Date();
        let end = new Date(itemEndDate);

        // Enforce minimum auction duration of 1 hour
        const minDurationMs = 60 * 60 * 1000; // 1 hour in milliseconds
        if (end - start < minDurationMs) {
            end = new Date(start.getTime() + minDurationMs);
        }

        if (end <= start) {
            return res.status(400).json({ message: 'Auction end date must be after start date' });
        }

        const newAuction = new Product({
            itemName,
            startingPrice,
            currentPrice: startingPrice,
            itemDescription,
            itemCategory,
            itemPhoto: imageUrl,
            itemStartDate: start,
            itemEndDate: end,
            seller: req.user.id,
        });
        await newAuction.save();

        res.status(201).json({ message: 'Auction created successfully', newAuction });
    } catch (error) {
        res.status(500).json({ message: 'Error creating auction', error: error.message });
    }
};

export const showAuction = async (req, res) => {
    try {
        const auction = await Product.find({ itemEndDate: { $gt: new Date() } })
            .populate("seller", "name")
            .select("itemName itemDescription currentPrice bids itemEndDate itemCategory itemPhoto seller")
            .sort({ createdAt: -1 });
        const formatted = auction.map(auction => ({
            _id: auction._id,
            itemName: auction.itemName,
            itemDescription: auction.itemDescription,
            currentPrice: auction.currentPrice,
            bidsCount: auction.bids.length,
            timeLeft: Math.max(0, new Date(auction.itemEndDate) - new Date()),
            itemCategory: auction.itemCategory,
            sellerName: auction.seller.name,
            itemPhoto: auction.itemPhoto,
        }));

        res.status(200).json(formatted);
    } catch (error) {
        return res.status(500).json({ message: 'Error fetching auctions', error: error.message });
    }
}

export const auctionById = async (req, res) => {
    try {
        const { id } = req.params;
        const auction = await Product.findById(id)
            .populate("seller", "name")
            .populate("bids.bidder", "name")
            .populate("winner", "name email");
        auction.bids.sort((a, b) => new Date(b.bidTime) - new Date(a.bidTime));
        res.status(200).json(auction);
    } catch (error) {
        return res.status(500).json({ message: 'Error fetching auctions', error: error.message });
    }
}

export const placeBid = async (req, res) => {
    try {
        const { bidAmount } = req.body;
        const user = req.user.id;
        const { id } = req.params;

        const product = await Product.findById(id).populate('bids.bidder', "name");
        if (!product) return res.status(404).json({ message: "Auction not found" });

        if (new Date(product.itemEndDate) < new Date()) return res.status(400).json({ message: "Auction has already ended" });

        const minBid = Math.max(product.currentPrice, product.startingPrice) + 1;
        const maxBid = Math.max(product.currentPrice, product.startingPrice) + 1000;
        if (bidAmount < minBid) return res.status(400).json({ message: `Bid must be at least Rs ${minBid}` })
        if (bidAmount > maxBid) return res.status(400).json({ message: `Bid must be at max Rs ${maxBid}` })

        product.bids.push({
            bidder: user,
            bidAmount: bidAmount,
        })

        product.currentPrice = bidAmount;
        await product.save();
        res.status(200).json({ message: "Bid placed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error placing bid", error: error.message })
    }
}

export const dashboardData = async (req, res) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const dateNow = new Date();

    // Existing stats
    const stats = await Product.aggregate([
      {
        $facet: {
          totalAuctions: [{ $count: "count" }],
          userAuctionCount: [{ $match: { seller: userObjectId } }, { $count: "count" }],
          activeAuctions: [
            { $match: { itemStartDate: { $lte: dateNow }, itemEndDate: { $gte: dateNow } } },
            { $count: "count" }
          ]
        }
      }
    ]);

    const totalAuctions = stats[0].totalAuctions[0]?.count || 0;
    const userAuctionCount = stats[0].userAuctionCount[0]?.count || 0;
    const activeAuctions = stats[0].activeAuctions[0]?.count || 0;

    // Latest global auctions
    const globalAuction = await Product.find({ itemEndDate: { $gt: dateNow } })
      .populate("seller", "name")
      .sort({ createdAt: -1 })
      .limit(3);
    const latestAuctions = globalAuction.map(a => ({
      _id: a._id,
      itemName: a.itemName,
      itemDescription: a.itemDescription,
      currentPrice: a.currentPrice,
      bidsCount: a.bids.length,
      timeLeft: Math.max(0, new Date(a.itemEndDate) - new Date()),
      itemCategory: a.itemCategory,
      sellerName: a.seller.name,
      itemPhoto: a.itemPhoto,
    }));

    // Latest auctions created by logged-in user
    const userAuction = await Product.find({ seller: userObjectId })
      .populate("seller", "name")
      .sort({ createdAt: -1 })
      .limit(3);
    const latestUserAuctions = userAuction.map(a => ({
      _id: a._id,
      itemName: a.itemName,
      itemDescription: a.itemDescription,
      currentPrice: a.currentPrice,
      bidsCount: a.bids.length,
      timeLeft: Math.max(0, new Date(a.itemEndDate) - new Date()),
      itemCategory: a.itemCategory,
      sellerName: a.seller.name,
      itemPhoto: a.itemPhoto,
    }));

    // Auctions where user is winner
    const winningAuctionsRaw = await Product.find({ winner: userObjectId })
      .populate("seller", "name")
      .populate("winner", "name email")
      .sort({ itemEndDate: -1 });
    const winningAuctions = winningAuctionsRaw.map(a => ({
      _id: a._id,
      itemName: a.itemName,
      itemDescription: a.itemDescription,
      currentPrice: a.currentPrice,
      itemCategory: a.itemCategory,
      sellerName: a.seller.name,
      winnerName: a.winner.name,
      itemPhoto: a.itemPhoto,
      isPaid: a.isPaid || false,
      transactionId: a.transactionId || null,
    }));

    // Auctions where user participated in bids
    const userBidsRaw = await Product.find({ "bids.bidder": userObjectId })
      .populate("seller", "name")
      .populate("bids.bidder", "name")
      .sort({ itemEndDate: -1 });
    const userBids = userBidsRaw.map(a => {
      const userBid = a.bids.filter(b => b.bidder._id.toString() === req.user.id);
      return {
        _id: a._id,
        itemName: a.itemName,
        itemDescription: a.itemDescription,
        currentPrice: a.currentPrice,
        itemCategory: a.itemCategory,
        sellerName: a.seller.name,
        bids: userBid.map(b => ({ amount: b.bidAmount, time: b.bidTime })),
        itemPhoto: a.itemPhoto,
      };
    });

    return res.status(200).json({
      totalAuctions,
      userAuctionCount,
      activeAuctions,
      latestAuctions,
      latestUserAuctions,
      winningAuctions,
      userBids,
    });

  } catch (error) {
    res.status(500).json({ message: "Error getting dashboard data", error: error.message });
  }
};


export const myAuction = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('Fetching winning auctions for user:', userId);

    const winningAuctions = await Product.find({ winner: userId })
      .select('itemName itemDescription currentPrice itemCategory itemPhoto isPaid transactionId createdBy winner')
      .populate('createdBy', 'name') // Seller name
      .populate('winner', 'name') // Winner name
      .sort({ createdAt: -1 })
      .lean();

    const formatted = winningAuctions.map(auction => ({
      _id: auction._id,
      itemName: auction.itemName,
      itemDescription: auction.itemDescription,
      currentPrice: auction.currentPrice,
      itemCategory: auction.itemCategory,
      itemPhoto: auction.itemPhoto,
      sellerName: auction.createdBy?.name || 'Unknown',
      winnerName: auction.winner?.name || 'Unknown',
      isPaid: auction.isPaid || false,
      transactionId: auction.transactionId || null,
    }));

    console.log('Winning auctions:', formatted);
    res.status(200).json({ winningAuctions: formatted });
  } catch (error) {
    console.error('Error fetching winning auctions:', error.message, error.stack);
    res.status(500).json({ message: 'Error fetching winning auctions', error: error.message });
  }
};

export const getAuctionWinner = async (req, res) => {
    const { id } = req.params;
    console.log("Searching for auction with ID:", id); // Debug log

    try {
        const auction = await Product.findById(id).populate("bids.bidder", "name email");
        console.log("Auction found:", auction); // Debug log

        if (!auction) return res.status(404).json({ error: "Auction not found" });

        if (new Date() < auction.itemEndDate) {
            return res.status(400).json({ error: "Auction not ended yet" });
        }

        if (!auction.bids || auction.bids.length === 0) {
            return res.status(200).json({ message: "No bids placed" });
        }

        const highestBid = auction.bids.reduce((max, bid) => bid.bidAmount > max.bidAmount ? bid : max, auction.bids[0]);

       // Store winner in DB if not already set
if (!auction.winner || auction.winner.toString() !== highestBid.bidder._id.toString()) {
    auction.winner = highestBid.bidder._id;
    await auction.save();
    console.log("Winner saved:", auction.winner); // <-- Add this line
}

        return res.status(200).json({
            winner: highestBid.bidder,
            amount: highestBid.bidAmount
        });
    } catch (err) {
        console.error("Error in getAuctionWinner:", err); // Debug log
        return res.status(500).json({ error: "Server error" });
    }
}