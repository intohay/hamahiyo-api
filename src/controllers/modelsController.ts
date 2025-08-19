import { Request, Response, NextFunction } from 'express';
import { ModelManager } from '../services/modelManager';
import { logger } from '../utils/logger';

class ModelsController {
  private modelManager: ModelManager;

  constructor() {
    this.modelManager = ModelManager.getInstance();
  }

  getModels = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { type } = req.query;
      const models = await this.modelManager.getAvailableModels(
        type as 'text' | 'voice' | undefined
      );

      res.json({
        models,
        count: models.length,
        ...(type && { type }),
      });
    } catch (error) {
      next(error);
    }
  };

  getModelById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { modelId } = req.params;
      const model = await this.modelManager.getModel(modelId);

      if (!model) {
        res.status(404).json({
          error: 'Model not found',
          modelId,
        });
        return;
      }

      res.json(model);
    } catch (error) {
      next(error);
    }
  };

  enableModel = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { modelId } = req.params;
      const success = await this.modelManager.enableModel(modelId);

      if (!success) {
        res.status(404).json({
          error: 'Model not found',
          modelId,
        });
        return;
      }

      logger.info(`Model ${modelId} enabled by admin`);
      res.json({
        message: 'Model enabled successfully',
        modelId,
      });
    } catch (error) {
      next(error);
    }
  };

  disableModel = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { modelId } = req.params;
      const success = await this.modelManager.disableModel(modelId);

      if (!success) {
        res.status(404).json({
          error: 'Model not found',
          modelId,
        });
        return;
      }

      logger.info(`Model ${modelId} disabled by admin`);
      res.json({
        message: 'Model disabled successfully',
        modelId,
      });
    } catch (error) {
      next(error);
    }
  };

  updateModel = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { modelId } = req.params;
      const updates = req.body;

      const updatedModel = await this.modelManager.updateModel(modelId, updates);

      if (!updatedModel) {
        res.status(404).json({
          error: 'Model not found',
          modelId,
        });
        return;
      }

      logger.info(`Model ${modelId} updated by admin`);
      res.json(updatedModel);
    } catch (error) {
      next(error);
    }
  };
}

export const modelsController = new ModelsController();