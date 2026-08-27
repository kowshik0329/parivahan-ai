import { Router } from 'express';
import { getAvailableSlots, bookAppointment } from '../controllers/appointmentController';
import { authenticateJWT } from '../middlewares/auth';

const router = Router();

router.use(authenticateJWT); // Protect all appointment routes

router.get('/available-slots', getAvailableSlots);
router.post('/book', bookAppointment);

export default router;
