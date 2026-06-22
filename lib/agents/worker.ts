import { LLMClient, WorkerExchange, WorkerRole } from "../types";
import { WORKER_SYSTEM_PROMPTS } from "./prompts";

export async function runWorker(
  role: WorkerRole,
  task: string,
  context: WorkerExchange[],
  client: LLMClient,
): Promise<string> {
  const userContent = formatUserMessage(task, context);

  const result = await client.complete([
    { role: "system", content: WORKER_SYSTEM_PROMPTS[role] },
    { role: "user", content: userContent },
  ]);

  return result.trim();
}

function formatUserMessage(task: string, context: WorkerExchange[]): string {
  if (context.length === 0) {
    return `Task: ${task}`;
  }

  const contextBlock = context
    .map(
      (exchange) => `[${exchange.worker}] ${exchange.task}\n${exchange.result}`,
    )
    .join("\n\n");

  return `Context from prior work:\n${contextBlock}\n\nTask: ${task}`;
}
