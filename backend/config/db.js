import mongoose from 'mongoose';
const uri = process.env.MONGO_URI;

const connectDB = async () => {
  try {
    if (!uri) {
      throw new Error('MONGO_URI is not set in environment variables');
    }

    await mongoose.connect(uri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
