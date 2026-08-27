import { Router } from 'express';
import { getAllOffices, getOfficeById, createOffice, updateOffice, deleteOffice } from '../controllers/rtoController';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

// Public routes
router.get('/', getAllOffices);
router.get('/:id', getOfficeById);

// Admin-only write routes
router.post('/', authenticateJWT, requireRole(['superadmin']), createOffice);
router.patch('/:id', authenticateJWT, requireRole(['superadmin']), updateOffice);
router.delete('/:id', authenticateJWT, requireRole(['superadmin']), deleteOffice);

export default router;
