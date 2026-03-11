import mongoose from 'mongoose';

// Define the schema for an Order
const orderSchema = new mongoose.Schema(
  {
    transactionId: { 
      type: String, 
      required: true, 
      unique: true 
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    buyerId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    sellerId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    amount: { 
      type: Number, 
      required: true 
    },
    hashedOtp: { 
      type: String, 
      required: true 
    },
    status: { 
      type: String, 
      default: 'pending' 
    },
    isRated: {
      type: Boolean,
      default: false
    },
    createdAt: { 
      type: Date, 
      default: Date.now 
    }
  },
  { timestamps: true }
);

// Create the Order model
const Order = mongoose.model('Order', orderSchema);

export default Order;