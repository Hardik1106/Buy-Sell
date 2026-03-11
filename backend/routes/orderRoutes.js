import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { createOrder, getOrders, getPendingOrdersForSeller, closeTransaction, cancelOrder, addSellerRating} from "../controllers/orderController.js";

const router = express.Router();

// Route to add a new order
router.post("/addorder", authMiddleware, createOrder);

// Route to get all orders
router.get("/gethistory", authMiddleware, getOrders);

// Route to get all pending delivery
router.get("/getpending", authMiddleware, getPendingOrdersForSeller);
// Route to close a transaction
router.post("/closetransaction", authMiddleware, closeTransaction);

// Route to cancel an order
router.post("/cancel", authMiddleware, cancelOrder);

// Add seller review
router.post("/rateSeller", authMiddleware, addSellerRating);

export default router;
