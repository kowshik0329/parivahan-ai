import { Router } from 'express';
import { createGrievance, getMyGrievances, getGrievanceById, updateGrievanceStatus } from '../controllers/grievanceController';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateJWT); // Protect all grievance routes

router.post('/', createGrievance);
router.get('/', getMyGrievances);
router.get('/:id', getGrievanceById);

// Admin-only updates
router.patch('/:id', requireRole(['officer', 'superadmin']), updateGrievanceStatus);

export default router;
