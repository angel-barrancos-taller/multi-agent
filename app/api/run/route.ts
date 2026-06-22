import { NextRequest } from "next/server";
import { runOrchestration } from "@/lib/orchestrator";
import { OpenRouterClient } from "@/lib/openrouter";
import { AgentEvent } from "@/lib/types";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const task = (body as { task?: unknown } | null)?.task;
  if (typeof task !== "string" || task.trim().length === 0) {
    return jsonError("task is required", 400);
  }

  const maxIterationsRaw = (body as { max_iterations?: unknown })
    .max_iterations;
  const maxIterations =
    typeof maxIterationsRaw === "number" ? maxIterationsRaw : undefined;

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return jsonError("Server is missing OPENROUTER_API_KEY", 500);
  }

  const client = new OpenRouterClient({
    apiKey,
    baseUrl: process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1",
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of runOrchestration(
          { task, max_iterations: maxIterations },
          client,
        )) {
          controller.enqueue(encodeEvent(event));
        }
      } catch (err) {
        controller.enqueue(
          encodeEvent({
            type: "error",
            message: err instanceof Error ? err.message : "Unknown error",
          }),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function encodeEvent(event: AgentEvent): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
}

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
