import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { TextGenerationService } from '../services/textGenerationService';
import { ModelManager } from '../services/modelManager';

export interface TextGenerationRequest extends Request {
  body: {
    prompt: string;
    model: string;
    maxTokens?: number;
    temperature?: number;
    topP?: number;
    systemPrompt?: string;
    conversationId?: string;
  };
  user?: {
    id: string;
    email: string;
  };
}

class TextController {
  private textService: TextGenerationService;
  private modelManager: ModelManager;

  constructor() {
    this.textService = new TextGenerationService();
    this.modelManager = ModelManager.getInstance();
  }

  generate = async (
    req: TextGenerationRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const requestId = uuidv4();
      const { prompt, model, maxTokens, temperature, topP, systemPrompt, conversationId } = req.body;
      const userId = req.user?.id;

      logger.info(`Text generation request: ${requestId}`, {
        userId,
        model,
        promptLength: prompt.length,
      });

      const modelInfo = await this.modelManager.getModel(model);
      if (!modelInfo || !modelInfo.enabled) {
        res.status(400).json({
          error: 'Invalid or disabled model',
          availableModels: await this.modelManager.getAvailableModels('text'),
        });
        return;
      }

      const result = await this.textService.generate({
        prompt,
        model,
        maxTokens: maxTokens || 1000,
        temperature: temperature || 0.7,
        topP: topP || 0.9,
        systemPrompt,
        conversationId: conversationId || uuidv4(),
        userId: userId || 'anonymous',
      });

      res.json({
        requestId,
        conversationId: result.conversationId,
        response: result.text,
        model: result.model,
        usage: result.usage,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  };

  stream = async (
    req: TextGenerationRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const requestId = uuidv4();
      const { prompt, model, maxTokens, temperature, topP, systemPrompt, conversationId } = req.body;
      const userId = req.user?.id;

      logger.info(`Text streaming request: ${requestId}`, {
        userId,
        model,
        promptLength: prompt.length,
      });

      const modelInfo = await this.modelManager.getModel(model);
      if (!modelInfo || !modelInfo.enabled) {
        res.status(400).json({
          error: 'Invalid or disabled model',
          availableModels: await this.modelManager.getAvailableModels('text'),
        });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const stream = await this.textService.generateStream({
        prompt,
        model,
        maxTokens: maxTokens || 1000,
        temperature: temperature || 0.7,
        topP: topP || 0.9,
        systemPrompt,
        conversationId: conversationId || uuidv4(),
        userId: userId || 'anonymous',
      });

      for await (const chunk of stream) {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }

      res.write('data: [DONE]\n\n');
      res.end();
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

      const history = await this.textService.getHistory(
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

export const textController = new TextController();