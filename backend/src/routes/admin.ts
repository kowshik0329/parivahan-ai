import { Router } from 'express';
import {
  getPendingApplications,
  verifyDocument,
  recordTestResult,
  getSystemStats,
  getAuditLogs,
  createOfficer,
  getAllOfficers
} from '../controllers/adminController';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateJWT); // Protect all admin routes

// Officer or Superadmin operations
router.get('/applications', requireRole(['officer', 'superadmin']), getPendingApplications);
router.post('/verify-document', requireRole(['officer', 'superadmin']), verifyDocument);
router.post('/record-test-result', requireRole(['officer', 'superadmin']), recordTestResult);
router.get('/stats', requireRole(['officer', 'superadmin']), getSystemStats);

// Superadmin-only operations
router.get('/audit-logs', requireRole(['superadmin']), getAuditLogs);
router.post('/officers', requireRole(['superadmin']), createOfficer);
router.get('/officers', requireRole(['superadmin']), getAllOfficers);

export default router;
