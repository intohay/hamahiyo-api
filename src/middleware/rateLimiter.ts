import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const textGenerationLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: 'Too many text generation requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const voiceGenerationLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 5,
  message: 'Too many voice generation requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});