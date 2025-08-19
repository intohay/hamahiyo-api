import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const voiceGenerationSchema = Joi.object({
  text: Joi.string().min(1).max(5000).required(),
  model: Joi.string().required(),
  voiceId: Joi.string().optional(),
  speed: Joi.number().min(0.25).max(4).optional(),
  pitch: Joi.number().min(0.5).max(2).optional(),
  format: Joi.string().valid('mp3', 'wav', 'ogg').optional(),
  emotion: Joi.string().optional(),
});

export const validateVoiceGeneration = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = voiceGenerationSchema.validate(req.body);
  
  if (error) {
    res.status(400).json({
      error: 'Validation error',
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    });
    return;
  }
  
  next();
};