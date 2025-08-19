import { Router } from 'express';
import { authenticate, adminOnly } from '../middleware/auth';
import { modelsController } from '../controllers/modelsController';

const router = Router();

router.get(
  '/',
  authenticate,
  modelsController.getModels
);

router.get(
  '/:modelId',
  authenticate,
  modelsController.getModelById
);

router.put(
  '/:modelId/enable',
  authenticate,
  adminOnly,
  modelsController.enableModel
);

router.put(
  '/:modelId/disable',
  authenticate,
  adminOnly,
  modelsController.disableModel
);

router.patch(
  '/:modelId',
  authenticate,
  adminOnly,
  modelsController.updateModel
);

export default router;