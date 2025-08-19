import { Router } from 'express';
import { voiceGenerationLimiter } from '../middleware/rateLimiter';
import { authenticate } from '../middleware/auth';
import { voiceController } from '../controllers/voiceController';
import { validateVoiceGeneration } from '../validators/voiceValidator';

const router = Router();

router.post(
  '/synthesize',
  authenticate,
  voiceGenerationLimiter,
  validateVoiceGeneration,
  voiceController.synthesize
);

router.get(
  '/voices',
  authenticate,
  voiceController.getAvailableVoices
);

router.get(
  '/history/:userId',
  authenticate,
  voiceController.getHistory
);

export default router;