import mongoose from 'mongoose';
import Item from "../models/Items.js";
import User from "../models/User.js";

// Add a new item
const addItem = async (req, res) => {
  console.log("Seller ID:", req.user.id);
  try {
    const { name, price, description, category }  = req.body;
    if (!name || !price || !description || !category) {
      return res.status(400).json({ message: "Please fill all fields." });
    }

    const newItem = new Item({
      name,
      price,
      description,
      category,
      sellerId: req.user.id,  // Extracted from authMiddleware
    });

    await newItem.save();
    res.status(201).json({ message: "Item added successfully", item: newItem });
  } catch (error) {
    console.error("Error adding item:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get items added by the logged-in user
const getUserItems = async (req, res) => {
  try {
    const items = await Item.find({ sellerId: req.user.id });
    res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all items
const getItems = async (req, res) => {
  try {
    const items = await Item.find({ isSold : false }).populate("sellerId", "firstName lastName email contactNumber");;
    res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Add an item to the cart
const addToCart = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that the ID is in a proper ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid item ID" });
    }

    const item = await Item.findById(id);
    if (!item) return res.status(401).json({ message: "Item not found" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(402).json({ message: "User not found" });

    // Check if the item belongs to the current user
    if (item.sellerId.toString() === req.user.id) {
      return res.status(403).json({ message: "You cannot add your own item to the cart" });
    }

    // Check if the item is already in the cart
    const isInCart = user.cartItems.some((cartItem) => cartItem.toString() === id);
    if (isInCart) {
      return res.status(404).json({ message: "Item already in cart" });
    }

    // Add the item to the cart
    user.cartItems.push(item._id);
    await user.save();

    res.status(200).json({ message: "Item added to cart" });
  } catch (error) {
    console.error("Error adding item to cart:", error.message);
    res.status(500).json({ message: "Error adding item to cart" });
  }
};

const getCartItems = async (req, res) => {
  try {
    // Find the user by their ID and populate the cartItems field with the full Item details
    const user = await User.findById(req.user.id).populate('cartItems'); // Populate cartItems with full item details
    if (!user) return res.status(404).json({ message: "User not found" });

    // Send back the full details of cart items
    res.status(200).json({ cartItems: user.cartItems });
  } catch (error) {
    console.error("Error fetching cart items:", error.message);
    res.status(500).json({ message: "Error fetching cart items" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Item ID from URL:", id); // Logs the item ID passed in the URL
    
    // Ensure user is authenticated and retrieve the user data
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Log the user's cart items for debugging
    console.log("User's cart items:", user.cartItems);

    // Convert the string `id` from the URL to an ObjectId
    const objectId = new mongoose.Types.ObjectId(id);

    // Check if the item is in the user's cart (use `.equals()` to compare ObjectId)
    const itemIndex = user.cartItems.findIndex(item => {
      console.log("Checking item:", item); // Log each item to check its format
      return item.equals(objectId); // Compare ObjectId using `.equals()`
    });

    if (itemIndex === -1) {
      console.log("Item not found in cart");
      return res.status(404).json({ message: "Item not found in cart" });
    }

    // Remove the item from the cart
    user.cartItems.splice(itemIndex, 1);
    await user.save();

    // Return the updated cart to the frontend
    res.status(200).json({ message: "Item removed from cart", cartItems: user.cartItems });
  } catch (error) {
    console.error("Error removing item from cart:", error.message);
    res.status(500).json({ message: "Error removing item from cart" });
  }
};

const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("sellerId", "firstName lastName email contactNumber averageRating totalRatings");
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: "Error fetching item details" });
  }
};

export {addItem, getUserItems , getItems, addToCart, getCartItems , removeFromCart, getItemById};