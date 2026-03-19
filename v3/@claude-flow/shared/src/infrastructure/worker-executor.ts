/**
 * Internal Worker Executor Abstraction - ADR-054
 * Allows executing agent tasks in-process without spawning child processes.
 *
 * @module @claude-flow/shared/infrastructure/worker-executor
 */

export interface WorkerExecuteOptions {
  model?: string;
  maxTurns?: number;
  timeout?: number;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Interface for internal worker execution
 */
export interface InternalWorkerExecutor {
  execute(role: string, prompt: string, options?: WorkerExecuteOptions): Promise<string>;
}

/**
 * Default implementation that might just log or throw if not overridden
 */
export class DefaultWorkerExecutor implements InternalWorkerExecutor {
  async execute(role: string, prompt: string, _options?: WorkerExecuteOptions): Promise<string> {
    throw new Error(`No internal executor registered for role: ${role}. Prompt: ${prompt.slice(0, 50)}...`);
  }
}
