import { Router } from 'express';
import { createApplication, getMyApplications, getApplicationById, uploadApplicationDocument, submitMockTest } from '../controllers/applicationController';
import { authenticateJWT } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

router.use(authenticateJWT); // Protect all routes

router.post('/', createApplication);
router.get('/', getMyApplications);
router.get('/:id', getApplicationById);
router.post('/:id/documents', upload.single('document'), uploadApplicationDocument);
router.post('/:id/submit-mock-test', submitMockTest);

export default router;
