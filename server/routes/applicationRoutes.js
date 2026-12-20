import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import {
  createApplicationRules,
  listApplicationsQueryRules,
  updateApplicationRules,
  validateObjectId,
} from '../middleware/validateApplication.js';

const router = Router();

router.get('/', listApplicationsQueryRules, getApplications);
router.get('/:id', validateObjectId, getApplicationById);
router.post('/', createApplicationRules, createApplication);
router.put('/:id', validateObjectId, updateApplicationRules, updateApplication);
router.delete('/:id', validateObjectId, deleteApplication);

export default router;
