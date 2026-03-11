import express from "express";
import { addItem, getUserItems , getItems, addToCart, getCartItems, removeFromCart, getItemById} from "../controllers/itemController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Route to add a new item
router.post("/adduseritem", authMiddleware, addItem);
// Route to get items listed by the logged-in user
router.get("/getuseritems", authMiddleware, getUserItems);

// Route to get all items
router.get("/getitems", authMiddleware, getItems);
// Route to add an item to the cart
router.post("/add-to-cart/:id", authMiddleware, addToCart);

// Route to get items in the cart
router.get("/getcart", authMiddleware, getCartItems);
// Route to remove an item from the cart
router.delete("/remove/:id", authMiddleware, removeFromCart);

// Route to get an item by ID
router.get("/:id", authMiddleware, getItemById);

export default router;
