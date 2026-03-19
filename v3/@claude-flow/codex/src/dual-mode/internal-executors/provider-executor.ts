import { InternalWorkerExecutor, WorkerExecuteOptions } from '@claude-flow/shared';
import { ProviderManager } from '@claude-flow/providers';

/**
 * Provider-based worker executor
 * Executes agent tasks using the registered LLM providers
 */
export class ProviderWorkerExecutor implements InternalWorkerExecutor {
  constructor(private providerManager: ProviderManager) {}

  async execute(role: string, prompt: string, options?: WorkerExecuteOptions): Promise<string> {
    const response = await this.providerManager.complete({
      messages: [
        { role: 'system', content: `You are a ${role.toUpperCase()} agent.` },
        { role: 'user', content: prompt }
      ],
      model: options?.model,
      maxTokens: options?.maxTurns ? options.maxTurns * 500 : 4000, // Heuristic mapping
      requestId: `worker-${role}-${Date.now()}`,
    });

    return response.content;
  }
}
