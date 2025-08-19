import { logger } from '../utils/logger';

export interface Model {
  id: string;
  name: string;
  type: 'text' | 'voice';
  version: string;
  enabled: boolean;
  description: string;
  capabilities: {
    maxTokens?: number;
    supportedLanguages?: string[];
    supportedVoices?: string[];
    features?: string[];
  };
  pricing?: {
    inputTokens?: number;
    outputTokens?: number;
    perRequest?: number;
  };
}

export class ModelManager {
  private static instance: ModelManager;
  private models: Map<string, Model>;

  private constructor() {
    this.models = new Map();
    this.initializeModels();
  }

  static getInstance(): ModelManager {
    if (!ModelManager.instance) {
      ModelManager.instance = new ModelManager();
    }
    return ModelManager.instance;
  }

  private initializeModels(): void {
    const textModels: Model[] = [
      {
        id: 'hamahiyo-text-v1',
        name: 'Hamahiyo Text v1',
        type: 'text',
        version: '1.0.0',
        enabled: true,
        description: 'Standard Hamahiyo-chan text generation model',
        capabilities: {
          maxTokens: 2000,
          supportedLanguages: ['ja', 'en'],
          features: ['conversation', 'completion', 'summarization'],
        },
        pricing: {
          inputTokens: 0.0001,
          outputTokens: 0.0002,
        },
      },
      {
        id: 'hamahiyo-text-v2',
        name: 'Hamahiyo Text v2',
        type: 'text',
        version: '2.0.0',
        enabled: true,
        description: 'Advanced Hamahiyo-chan text generation model with improved context understanding',
        capabilities: {
          maxTokens: 4000,
          supportedLanguages: ['ja', 'en', 'zh', 'ko'],
          features: ['conversation', 'completion', 'summarization', 'translation', 'code-generation'],
        },
        pricing: {
          inputTokens: 0.0002,
          outputTokens: 0.0004,
        },
      },
      {
        id: 'hamahiyo-text-lite',
        name: 'Hamahiyo Text Lite',
        type: 'text',
        version: '1.0.0',
        enabled: true,
        description: 'Lightweight Hamahiyo-chan model for fast responses',
        capabilities: {
          maxTokens: 1000,
          supportedLanguages: ['ja', 'en'],
          features: ['conversation', 'completion'],
        },
        pricing: {
          inputTokens: 0.00005,
          outputTokens: 0.0001,
        },
      },
    ];

    const voiceModels: Model[] = [
      {
        id: 'hamahiyo-voice-v1',
        name: 'Hamahiyo Voice v1',
        type: 'voice',
        version: '1.0.0',
        enabled: true,
        description: 'Standard Hamahiyo-chan voice synthesis model',
        capabilities: {
          supportedLanguages: ['ja'],
          supportedVoices: ['hamahiyo-normal', 'hamahiyo-soft'],
          features: ['tts', 'emotion-control'],
        },
        pricing: {
          perRequest: 0.01,
        },
      },
      {
        id: 'hamahiyo-voice-v2',
        name: 'Hamahiyo Voice v2',
        type: 'voice',
        version: '2.0.0',
        enabled: true,
        description: 'Advanced Hamahiyo-chan voice with multiple emotions and styles',
        capabilities: {
          supportedLanguages: ['ja', 'en'],
          supportedVoices: ['hamahiyo-normal', 'hamahiyo-soft', 'hamahiyo-energetic'],
          features: ['tts', 'emotion-control', 'voice-cloning', 'singing'],
        },
        pricing: {
          perRequest: 0.02,
        },
      },
    ];

    [...textModels, ...voiceModels].forEach(model => {
      this.models.set(model.id, model);
    });

    logger.info(`ModelManager initialized with ${this.models.size} models`);
  }

  async getModel(modelId: string): Promise<Model | undefined> {
    return this.models.get(modelId);
  }

  async getAvailableModels(type?: 'text' | 'voice'): Promise<Model[]> {
    const models = Array.from(this.models.values());
    
    if (type) {
      return models.filter(model => model.type === type && model.enabled);
    }
    
    return models.filter(model => model.enabled);
  }

  async enableModel(modelId: string): Promise<boolean> {
    const model = this.models.get(modelId);
    if (model) {
      model.enabled = true;
      logger.info(`Model ${modelId} enabled`);
      return true;
    }
    return false;
  }

  async disableModel(modelId: string): Promise<boolean> {
    const model = this.models.get(modelId);
    if (model) {
      model.enabled = false;
      logger.info(`Model ${modelId} disabled`);
      return true;
    }
    return false;
  }

  async updateModel(modelId: string, updates: Partial<Model>): Promise<Model | null> {
    const model = this.models.get(modelId);
    if (model) {
      const updatedModel = { ...model, ...updates, id: modelId };
      this.models.set(modelId, updatedModel);
      logger.info(`Model ${modelId} updated`);
      return updatedModel;
    }
    return null;
  }
}