import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const textGenerationSchema = Joi.object({
  prompt: Joi.string().min(1).max(10000).required(),
  model: Joi.string().required(),
  maxTokens: Joi.number().min(1).max(4000).optional(),
  temperature: Joi.number().min(0).max(2).optional(),
  topP: Joi.number().min(0).max(1).optional(),
  systemPrompt: Joi.string().max(2000).optional(),
  conversationId: Joi.string().uuid().optional(),
});

export const validateTextGeneration = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = textGenerationSchema.validate(req.body);
  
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