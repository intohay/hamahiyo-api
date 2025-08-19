import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

export interface TextGenerationParams {
  prompt: string;
  model: string;
  maxTokens: number;
  temperature: number;
  topP: number;
  systemPrompt?: string;
  conversationId: string;
  userId: string;
}

export interface TextGenerationResult {
  text: string;
  model: string;
  conversationId: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChunk {
  text: string;
  isComplete: boolean;
}

export class TextGenerationService {
  async generate(params: TextGenerationParams): Promise<TextGenerationResult> {
    logger.info('Generating text', {
      model: params.model,
      userId: params.userId,
      conversationId: params.conversationId,
    });

    const mockResponse = `This is a mock response from Hamahiyo-chan using model ${params.model}. In production, this would connect to your actual AI model.`;

    const result: TextGenerationResult = {
      text: mockResponse,
      model: params.model,
      conversationId: params.conversationId,
      usage: {
        promptTokens: params.prompt.length,
        completionTokens: mockResponse.length,
        totalTokens: params.prompt.length + mockResponse.length,
      },
    };

    await this.saveToHistory(params, result);

    return result;
  }

  async *generateStream(params: TextGenerationParams): AsyncGenerator<StreamChunk> {
    logger.info('Streaming text generation', {
      model: params.model,
      userId: params.userId,
      conversationId: params.conversationId,
    });

    const mockResponse = `This is a streaming response from Hamahiyo-chan using model ${params.model}.`;
    const words = mockResponse.split(' ');

    for (const word of words) {
      yield {
        text: word + ' ',
        isComplete: false,
      };
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    yield {
      text: '',
      isComplete: true,
    };
  }

  async getHistory(userId: string, limit: number, offset: number): Promise<unknown[]> {
    logger.info('Fetching conversation history', { userId, limit, offset });
    
    return [
      {
        id: uuidv4(),
        conversationId: uuidv4(),
        prompt: 'Sample prompt',
        response: 'Sample response',
        model: 'hamahiyo-v1',
        timestamp: new Date().toISOString(),
      },
    ];
  }

  private async saveToHistory(params: TextGenerationParams, result: TextGenerationResult): Promise<void> {
    logger.info('Saving to history', {
      userId: params.userId,
      conversationId: params.conversationId,
    });
  }
}