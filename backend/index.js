import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import session from "express-session";


dotenv.config();

// database connection
connectDB();

const app = express();

app.use(cors({ origin: 'http://localhost:5173' })); // Vite default port

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/useritems', itemRoutes);
app.use('/api/items', itemRoutes);  
app.use('/api/orders', orderRoutes);
app.use('/api/support', chatRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));