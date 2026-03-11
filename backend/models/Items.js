import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ["Clothing", "Electronics", "Books", "Grocery"] },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isSold: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Item", ItemSchema);
