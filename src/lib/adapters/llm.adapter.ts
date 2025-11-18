/**
 * LLM Provider Adapter Interface
 * Allows plugging in different AI providers (OpenAI, Anthropic, local models, etc.)
 */

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMCompletionOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  jsonMode?: boolean
}

export interface LLMCompletionResult {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

/**
 * Base interface for LLM providers
 */
export interface ILLMAdapter {
  name: string
  generateCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResult>
  isAvailable(): Promise<boolean>
}

/**
 * OpenAI Adapter Implementation
 */
export class OpenAIAdapter implements ILLMAdapter {
  name = 'OpenAI'
  private apiKey: string
  private baseUrl: string

  constructor(apiKey?: string, baseUrl?: string) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || ''
    this.baseUrl = baseUrl || 'https://api.openai.com/v1'
  }

  async generateCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResult> {
    const OpenAI = (await import('openai')).default
    const client = new OpenAI({ apiKey: this.apiKey })

    const response = await client.chat.completions.create({
      model: options?.model || 'gpt-4o-mini',
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
      response_format: options?.jsonMode ? { type: 'json_object' } : undefined,
    })

    return {
      content: response.choices[0]?.message?.content || '',
      usage: response.usage
        ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          }
        : undefined,
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey
  }
}

/**
 * Mock/Testing Adapter
 */
export class MockLLMAdapter implements ILLMAdapter {
  name = 'Mock'

  async generateCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResult> {
    // Return a mock response based on the last message
    const lastMessage = messages[messages.length - 1]
    const mockResponse = {
      summary: 'This is a mock AI summary for testing purposes.',
      themes: ['test', 'mock', 'example'],
    }

    return {
      content: options?.jsonMode ? JSON.stringify(mockResponse) : mockResponse.summary,
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150,
      },
    }
  }

  async isAvailable(): Promise<boolean> {
    return true
  }
}

/**
 * LLM Adapter Registry
 */
class LLMAdapterRegistry {
  private adapters: Map<string, ILLMAdapter> = new Map()
  private defaultAdapter: string = 'openai'

  register(key: string, adapter: ILLMAdapter): void {
    this.adapters.set(key, adapter)
  }

  get(key?: string): ILLMAdapter {
    const adapterKey = key || this.defaultAdapter
    const adapter = this.adapters.get(adapterKey)

    if (!adapter) {
      throw new Error(`LLM adapter '${adapterKey}' not found`)
    }

    return adapter
  }

  setDefault(key: string): void {
    if (!this.adapters.has(key)) {
      throw new Error(`Cannot set default to non-existent adapter '${key}'`)
    }
    this.defaultAdapter = key
  }

  list(): string[] {
    return Array.from(this.adapters.keys())
  }
}

// Global registry instance
export const llmAdapters = new LLMAdapterRegistry()

// Register default adapters
llmAdapters.register('openai', new OpenAIAdapter())
llmAdapters.register('mock', new MockLLMAdapter())
