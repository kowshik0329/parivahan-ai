import { Router } from 'express';
import { getMe, updateProfile, uploadPhoto, uploadSignature } from '../controllers/userController';
import { authenticateJWT } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

router.use(authenticateJWT); // Protect all user routes

router.get('/me', getMe);
router.patch('/me', updateProfile);
router.post('/upload-photo', upload.single('photo'), uploadPhoto);
router.post('/upload-signature', upload.single('signature'), uploadSignature);

export default router;
