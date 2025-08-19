import { Router } from 'express';
import textRoutes from './text';
import voiceRoutes from './voice';
import authRoutes from './auth';
import modelsRoutes from './models';

const router = Router();

router.use('/auth', authRoutes);
router.use('/text', textRoutes);
router.use('/voice', voiceRoutes);
router.use('/models', modelsRoutes);

router.get('/', (_req, res) => {
  res.json({
    message: 'Hamahiyo API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      text: '/api/text',
      voice: '/api/voice',
      models: '/api/models',
      health: '/health'
    }
  });
});

export default router;