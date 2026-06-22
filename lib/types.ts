export type WorkerRole = "researcher" | "writer" | "reviewer";

export const WORKER_ROLES: WorkerRole[] = ["researcher", "writer", "reviewer"];

export interface RunRequest {
  task: string;
  max_iterations?: number;
}

export interface WorkerExchange {
  worker: WorkerRole;
  task: string;
  result: string;
}

export type SupervisorDecision =
  | { kind: "delegate"; worker: WorkerRole; task: string }
  | { kind: "final"; output: string }
  | { kind: "invalid"; raw: string };

export type AgentEvent =
  | { type: "iteration"; n: number; max: number }
  | { type: "supervisor_thinking" }
  | { type: "supervisor_decision"; worker: WorkerRole; task: string }
  | { type: "worker_start"; worker: WorkerRole }
  | { type: "worker_result"; worker: WorkerRole; result: string }
  | { type: "final"; output: string; forced: boolean }
  | { type: "error"; message: string };

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMClient {
  complete(messages: ChatMessage[]): Promise<string>;
}
