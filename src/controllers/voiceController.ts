import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { VoiceGenerationService } from '../services/voiceGenerationService';
import { ModelManager } from '../services/modelManager';

export interface VoiceGenerationRequest extends Request {
  body: {
    text: string;
    model: string;
    voiceId?: string;
    speed?: number;
    pitch?: number;
    format?: 'mp3' | 'wav' | 'ogg';
    emotion?: string;
  };
  user?: {
    id: string;
    email: string;
  };
}

class VoiceController {
  private voiceService: VoiceGenerationService;
  private modelManager: ModelManager;

  constructor() {
    this.voiceService = new VoiceGenerationService();
    this.modelManager = ModelManager.getInstance();
  }

  synthesize = async (
    req: VoiceGenerationRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const requestId = uuidv4();
      const { text, model, voiceId, speed, pitch, format, emotion } = req.body;
      const userId = req.user?.id;

      logger.info(`Voice synthesis request: ${requestId}`, {
        userId,
        model,
        textLength: text.length,
        format,
      });

      const modelInfo = await this.modelManager.getModel(model);
      if (!modelInfo || !modelInfo.enabled) {
        res.status(400).json({
          error: 'Invalid or disabled model',
          availableModels: await this.modelManager.getAvailableModels('voice'),
        });
        return;
      }

      const result = await this.voiceService.synthesize({
        text,
        model,
        voiceId: voiceId || 'default',
        speed: speed || 1.0,
        pitch: pitch || 1.0,
        format: format || 'mp3',
        emotion: emotion || 'neutral',
        userId: userId || 'anonymous',
      });

      res.setHeader('Content-Type', `audio/${result.format}`);
      res.setHeader('Content-Disposition', `attachment; filename="hamahiyo_${requestId}.${result.format}"`);
      res.setHeader('X-Request-Id', requestId);
      res.setHeader('X-Audio-Duration', result.duration.toString());
      
      res.send(result.audioBuffer);
    } catch (error) {
      next(error);
    }
  };

  getAvailableVoices = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const voices = await this.voiceService.getAvailableVoices();
      
      res.json({
        voices,
        count: voices.length,
      });
    } catch (error) {
      next(error);
    }
  };

  getHistory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId } = req.params;
      const { limit = 50, offset = 0 } = req.query;

      const history = await this.voiceService.getHistory(
        userId,
        Number(limit),
        Number(offset)
      );

      res.json({
        userId,
        history,
        count: history.length,
        limit: Number(limit),
        offset: Number(offset),
      });
    } catch (error) {
      next(error);
    }
  };
}

export const voiceController = new VoiceController();