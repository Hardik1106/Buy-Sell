import mongoose from 'mongoose';
import Order from '../models/Orders.js';
import Item from '../models/Items.js';
import User from '../models/User.js';
import { encryptOtp, decryptOtp } from '../utils/encryption.js';
import crypto from 'crypto';

const createOrder = async (req, res) => {
    try {
      console.log('Creating order');
      const { amount, sellerId, itemId } = req.body;
      const buyerId = req.user.id;
  
      // Generate a unique transaction ID for each item
      const transactionId = crypto.randomBytes(16).toString('hex');
  
      // Hash the OTP
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      console.log('OTP:', otp);
      const hashedOtp = encryptOtp(otp);
  
      // Create the order document
      const order = new Order({
        transactionId,
        itemId,
        buyerId,
        sellerId,
        amount,
        hashedOtp
      });
  
      // Save the order to the database
      await order.save();
  
      // Mark the item as sold
      const item = await Item.findById(itemId);
      if (item) {
        item.isSold = true; // Mark as sold
        await item.save();
      }

      res.status(201).json({ message: 'Order created successfully for item', order });
    } catch (error) {
      console.error('Error creating order:', error.message);
      res.status(500).json({ message: 'Error creating order' });
    }
};

const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get pending orders (not yet processed)
    const pendingOrders = await Order.find({ buyerId: userId, status: "pending" })
      .populate("itemId", "name price")
      .select("transactionId hashedOtp itemId amount createdAt");

    if (!pendingOrders || pendingOrders.length === 0) {
      console.log("No pending orders found.");
    }

    // Decrypt OTP before sending to frontend
    const decryptedPendingOrders = pendingOrders.map((order) => {
      try {
        // Check if hashedOtp exists
        if (!order.hashedOtp) {
          console.log(`No OTP found for order with transactionId: ${order.transactionId}`);
          return { ...order.toObject(), otp: null }; // Return null OTP if not found
        }

        // Decrypt OTP
        const decryptedOtp = decryptOtp(order.hashedOtp);
        return { ...order.toObject(), hashedOtp: decryptedOtp }; // Include decrypted OTP in the response
      } catch (error) {
        console.error(`Error decrypting OTP for order ${order.transactionId}:`, error.message);
        return { ...order.toObject(), otp: null }; // Return null OTP if error occurs
      }
    });
      
    // Get bought items (completed orders where the user is the buyer)
    const boughtItems = await Order.find({ buyerId: userId, status: "completed" })
    .populate("itemId", "name price")
    .populate("sellerId", "firstName lastName")
    .select("transactionId itemId amount createdAt sellerId isRated");
    
    // Get sold items (completed orders where the user is the seller)
    const soldItems = await Order.find({ sellerId: userId, status: "completed" })
    .populate("itemId", "name price")
    .populate("buyerId", "firstName lastName")
    .select("transactionId itemId amount createdAt buyerId isRated");
    
    res.status(200).json({
      pendingOrders: decryptedPendingOrders,
      boughtItems: boughtItems.map((order) => ({
        transactionId: order.transactionId,
        item: order.itemId ? order.itemId.toObject() : { name: "Unknown", price: 0 },
        amount: order.amount,
        purchasedAt: order.createdAt,
        seller: order.sellerId ? order.sellerId.toObject() : { firstName: "Unknown", lastName: "Unknown" }, // Check for sellerId
        isRated: order.isRated || false,
      })),
      
      soldItems: soldItems.map((order) => ({
        transactionId: order.transactionId,
        item: order.itemId ? order.itemId.toObject() : { name: "Unknown", price: 0 },
        amount: order.amount,
        soldAt: order.createdAt,
        buyer: order.buyerId ? order.buyerId.toObject() : { firstName: "Unknown", lastName: "Unknown" }, // Check for buyerId
        isRated: order.isRated || false,
      })),
    });
  } catch (error) {
    console.error("Error fetching order history:", error.message);
    res.status(500).json({ message: "Error fetching order history" });
  }
};
  
// Get all pending orders for a seller (orders to be delivered)
const getPendingOrdersForSeller = async (req, res) => {
  try {
    const sellerId = req.user.id; // Assuming seller is authenticated and we have user ID in the token
    
    // Find all pending orders for this seller
    const pendingOrders = await Order.find({ sellerId, status: "pending" })
      .populate("itemId", "name price")
      .populate("buyerId", "firstName lastName email contactNumber")
      .select("transactionId itemId amount buyerId createdAt hashedOtp");

    if (!pendingOrders) {
      return res.status(404).json({ message: "No pending orders found." });
    }

    res.status(200).json(pendingOrders);
  } catch (error) {
    console.error("Error fetching pending orders:", error.message);
    res.status(500).json({ message: "Error fetching pending orders." });
  }
};

// Close the transaction by validating the OTP
const closeTransaction = async (req, res) => {
  try {
    const { transactionId, otpEntered } = req.body;
    const order = await Order.findById(transactionId).populate("itemId").populate("buyerId");

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Decrypt the OTP stored in the order
    const decryptedOtp = decryptOtp(order.hashedOtp);
    if (decryptedOtp !== otpEntered) {
      return res.status(400).json({ message: "Incorrect OTP entered" });
    }

    // If OTP is correct, close the transaction
    order.status = "completed"; // Mark as completed
    await order.save();

    // Update order history for the buyer (you can implement additional logic if needed)
    // You can add logic here to reflect changes in the buyer's order history page

    res.status(200).json({ message: "Transaction successfully closed" });
  } catch (error) {
    console.error("Error closing transaction:", error.message);
    res.status(500).json({ message: "Error closing transaction" });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { transactionId } = req.body;

    console.log("Cancelling order:", transactionId);

    // Find the order in the database
    const order = await Order.findById(transactionId).populate("itemId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Mark the item as available again
    if (order.itemId) {
      order.itemId.isSold = false;
      await order.itemId.save();
    }

    console.log("Order ID:", order.transactionId);

    // Delete the order from the database
    await Order.findByIdAndDelete(transactionId);

    console.log("Order cancelled successfully");
    res.status(200).json({ message: "Order successfully cancelled" });
  } catch (error) {
    console.error("Error cancelling order:", error.message);
    res.status(500).json({ message: "Error cancelling order" });
  }
};

const addSellerRating = async (req, res) => {
  try {
    let { transactionId, rating } = req.body;

    // Log transactionId and rating for debugging purposes
    
    if (!transactionId || rating === undefined) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    console.log(transactionId, rating);

    // Retrieve the order using the transactionId
    const order = await Order.findOne({ transactionId: transactionId });
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Check if the user has already rated this order
    if (order.isRated) {
      return res.status(410).json({ message: "You have already rated this seller" });
    }

    // Assuming that sellerId is available in the order
    const sellerId = order.sellerId;
    if (!mongoose.Types.ObjectId.isValid(sellerId)) {
      return res.status(400).json({ message: "Invalid seller ID" });
    }

    // Retrieve the seller information
    const seller = await User.findById(sellerId);
    if (!seller) return res.status(404).json({ message: "Seller not found" });

    // Validate the rating value
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Invalid rating value" });
    }

    // Update seller's average rating
    seller.averageRating =
      (seller.averageRating * seller.totalRatings + rating) / (seller.totalRatings + 1);
    seller.totalRatings += 1;

    // Mark the order as rated
    order.isRated = true;

    // Save the seller and order data
    await seller.save();
    await order.save();

    console.log("Rating submitted successfully");

    res.status(200).json({ message: "Rating submitted successfully" });
  } catch (error) {
    console.error("Error submitting rating:", error);
    res.status(500).json({ message: "Error submitting rating" });
  }
};

export { createOrder, getOrders , getPendingOrdersForSeller, closeTransaction, cancelOrder , addSellerRating };
