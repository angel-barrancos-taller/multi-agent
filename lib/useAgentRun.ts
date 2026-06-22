"use client";

import { useCallback, useState } from "react";
import { AgentEvent } from "./types";

export interface UseAgentRunResult {
  events: AgentEvent[];
  isRunning: boolean;
  error: string | null;
  run: (task: string, maxIterations: number) => void;
}

export function useAgentRun(): UseAgentRunResult {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback((task: string, maxIterations: number) => {
    setEvents([]);
    setError(null);
    setIsRunning(true);

    void streamRun(task, maxIterations, setEvents, setError, setIsRunning);
  }, []);

  return { events, isRunning, error, run };
}

async function streamRun(
  task: string,
  maxIterations: number,
  setEvents: React.Dispatch<React.SetStateAction<AgentEvent[]>>,
  setError: React.Dispatch<React.SetStateAction<string | null>>,
  setIsRunning: React.Dispatch<React.SetStateAction<boolean>>,
): Promise<void> {
  try {
    const response = await fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, max_iterations: maxIterations }),
    });

    if (!response.ok || !response.body) {
      setError(`Request failed with status ${response.status}`);
      setIsRunning(false);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed.startsWith("data:")) continue;
        const json = trimmed.slice("data:".length).trim();
        const event = JSON.parse(json) as AgentEvent;
        setEvents((prev) => [...prev, event]);
      }
    }
  } catch (err) {
    setError(err instanceof Error ? err.message : "Unknown error");
  } finally {
    setIsRunning(false);
  }
}
