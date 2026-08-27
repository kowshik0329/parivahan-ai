import { Router } from 'express';
import { register, login, sendOtp, verifyOtp, refresh, forgotPassword } from '../controllers/authController';
import { authLimiter, otpLimiter } from '../middlewares/rateLimit';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/send-otp', otpLimiter, sendOtp);
router.post('/verify-otp', otpLimiter, verifyOtp);
router.post('/refresh-token', refresh);
router.post('/forgot-password', authLimiter, forgotPassword);

export default router;
