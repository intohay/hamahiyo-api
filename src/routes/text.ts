import { Router } from 'express';
import { textGenerationLimiter } from '../middleware/rateLimiter';
import { authenticate } from '../middleware/auth';
import { textController } from '../controllers/textController';
import { validateTextGeneration } from '../validators/textValidator';

const router = Router();

router.post(
  '/generate',
  authenticate,
  textGenerationLimiter,
  validateTextGeneration,
  textController.generate
);

router.post(
  '/stream',
  authenticate,
  textGenerationLimiter,
  validateTextGeneration,
  textController.stream
);

router.get(
  '/history/:userId',
  authenticate,
  textController.getHistory
);

export default router;