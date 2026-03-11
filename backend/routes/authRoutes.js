import { registerUser, loginUser , getUserProfile, updateProfile, changePassword, casLogin} from '../controllers/authController.js';
import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', authMiddleware, getUserProfile);
router.put('/profile', authMiddleware, updateProfile);
router.put('/change-password', authMiddleware, changePassword);

router.get('/caslogin', casLogin);


export default router;