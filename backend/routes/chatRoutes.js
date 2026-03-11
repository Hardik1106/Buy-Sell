import {chatBot} from '../controllers/chatController.js';
import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, chatBot);

export default router;