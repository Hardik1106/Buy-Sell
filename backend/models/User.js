import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, default: "User" },
  lastName: { type: String, required: true, default: "User" },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    validate: {
      validator: function (email) {
        return /^\S+@\S+\.\S+$/.test(email);
      },
      message: "Please enter a valid email address!",
    },
  },
  age: { type: Number, required: true },
  contactNumber: { type: String, required: true },
  password: { type: String, required: true },
  cartItems: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',  // Reference to the Item model
  }],
  averageRating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;
