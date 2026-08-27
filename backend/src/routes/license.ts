import { Router } from 'express';
import { getMyLicenses, getLicenseById, verifyLicensePublic } from '../controllers/licenseController';
import { authenticateJWT } from '../middlewares/auth';

const router = Router();

// Public verification route - accessible by anyone scanning QR
router.get('/verify/:token', verifyLicensePublic);

// Authenticated user routes
router.get('/my', authenticateJWT, getMyLicenses);
router.get('/:id', authenticateJWT, getLicenseById);

export default router;
