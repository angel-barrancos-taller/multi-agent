import { parseSupervisorResponse } from "./agents/parser";
import { SUPERVISOR_SYSTEM_PROMPT } from "./agents/prompts";
import { runWorker } from "./agents/worker";
import {
  AgentEvent,
  ChatMessage,
  LLMClient,
  RunRequest,
  WorkerExchange,
} from "./types";

const DEFAULT_MAX_ITERATIONS = 5;
const MIN_MAX_ITERATIONS = 1;
const MAX_MAX_ITERATIONS = 10;

const REPROMPT_REMINDER = `Your previous response did not match the required format.
Respond with EXACTLY one of:

DELEGATE: <researcher|writer|reviewer>
TASK: <instructions>

or

FINAL: <answer>`;

export async function* runOrchestration(
  request: RunRequest,
  client: LLMClient,
): AsyncGenerator<AgentEvent> {
  const task = request.task;
  const maxIterations = clampIterations(request.max_iterations);
  const context: WorkerExchange[] = [];

  for (let n = 1; n <= maxIterations; n += 1) {
    yield { type: "iteration", n, max: maxIterations };
    yield { type: "supervisor_thinking" };

    const messages = buildSupervisorMessages(task, context);
    let raw = await client.complete(messages);
    let decision = parseSupervisorResponse(raw);

    if (decision.kind === "invalid") {
      const reprompted = await client.complete([
        ...messages,
        { role: "assistant", content: raw },
        { role: "user", content: REPROMPT_REMINDER },
      ]);
      decision = parseSupervisorResponse(reprompted);
      raw = reprompted;
    }

    if (decision.kind === "invalid") {
      yield {
        type: "error",
        message: "Supervisor produced an invalid response.",
      };
      continue;
    }

    if (decision.kind === "final") {
      yield { type: "final", output: decision.output, forced: false };
      return;
    }

    yield {
      type: "supervisor_decision",
      worker: decision.worker,
      task: decision.task,
    };
    yield { type: "worker_start", worker: decision.worker };

    const result = await runWorker(
      decision.worker,
      decision.task,
      context,
      client,
    );
    context.push({ worker: decision.worker, task: decision.task, result });

    yield { type: "worker_result", worker: decision.worker, result };
  }

  const forcedOutput = await client.complete(
    buildSupervisorMessages(task, context, true),
  );
  yield { type: "final", output: forcedOutput.trim(), forced: true };
}

function clampIterations(value: number | undefined): number {
  const candidate = value ?? DEFAULT_MAX_ITERATIONS;
  return Math.min(MAX_MAX_ITERATIONS, Math.max(MIN_MAX_ITERATIONS, candidate));
}

function buildSupervisorMessages(
  task: string,
  context: WorkerExchange[],
  forceFinal = false,
): ChatMessage[] {
  const contextBlock =
    context.length === 0
      ? "No work has been done yet."
      : context
          .map(
            (exchange) =>
              `[${exchange.worker}] ${exchange.task}\n${exchange.result}`,
          )
          .join("\n\n");

  const instruction = forceFinal
    ? "The iteration limit has been reached. Respond with FINAL: followed by the best possible synthesized answer using only the work completed so far."
    : "Decide the next step.";

  return [
    { role: "system", content: SUPERVISOR_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Task: ${task}\n\nWork completed so far:\n${contextBlock}\n\n${instruction}`,
    },
  ];
}
