import { Router } from 'express';
import { createOrder, verifyPayment, getPaymentHistory } from '../controllers/paymentController';
import { authenticateJWT } from '../middlewares/auth';

const router = Router();

router.use(authenticateJWT); // Protect all payment endpoints

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

export default router;
