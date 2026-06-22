import { runOrchestration } from "./orchestrator";
import { AgentEvent, ChatMessage, LLMClient } from "./types";

async function collect(
  iterable: AsyncGenerator<AgentEvent>,
): Promise<AgentEvent[]> {
  const events: AgentEvent[] = [];
  for await (const event of iterable) {
    events.push(event);
  }
  return events;
}

function scriptedClient(responses: string[]): LLMClient {
  let call = 0;
  return {
    complete: jest.fn(async (_messages: ChatMessage[]) => {
      const response = responses[call] ?? responses[responses.length - 1];
      call += 1;
      return response;
    }),
  };
}

describe("runOrchestration", () => {
  it("runs a full delegate -> delegate -> delegate -> final flow", async () => {
    const client = scriptedClient([
      "DELEGATE: researcher\nTASK: Research owls", // supervisor call 1
      "Owls are nocturnal birds of prey.", // researcher worker call
      "DELEGATE: writer\nTASK: Write about owls", // supervisor call 2
      "Owls are fascinating nocturnal birds of prey.", // writer worker call
      "DELEGATE: reviewer\nTASK: Review the draft", // supervisor call 3
      "The draft looks accurate and clear.", // reviewer worker call
      "FINAL: Owls are fascinating nocturnal birds of prey, well reviewed.", // supervisor call 4
    ]);

    const events = await collect(
      runOrchestration(
        { task: "Tell me about owls", max_iterations: 5 },
        client,
      ),
    );

    const types = events.map((e) => e.type);
    expect(types).toEqual([
      "iteration",
      "supervisor_thinking",
      "supervisor_decision",
      "worker_start",
      "worker_result",
      "iteration",
      "supervisor_thinking",
      "supervisor_decision",
      "worker_start",
      "worker_result",
      "iteration",
      "supervisor_thinking",
      "supervisor_decision",
      "worker_start",
      "worker_result",
      "iteration",
      "supervisor_thinking",
      "final",
    ]);

    const finalEvent = events[events.length - 1];
    expect(finalEvent).toEqual({
      type: "final",
      output: "Owls are fascinating nocturnal birds of prey, well reviewed.",
      forced: false,
    });

    const decision1 = events[2];
    expect(decision1).toEqual({
      type: "supervisor_decision",
      worker: "researcher",
      task: "Research owls",
    });
  });

  it("forces completion at max_iterations if supervisor never emits FINAL", async () => {
    const client = scriptedClient([
      "DELEGATE: researcher\nTASK: Research topic",
      "Some research result.",
    ]);

    const events = await collect(
      runOrchestration({ task: "Loop forever", max_iterations: 2 }, client),
    );

    const finalEvent = events[events.length - 1];
    expect(finalEvent.type).toBe("final");
    expect((finalEvent as { forced: boolean }).forced).toBe(true);

    const iterationEvents = events.filter((e) => e.type === "iteration");
    expect(iterationEvents).toHaveLength(2);
  });

  it("re-prompts once on invalid supervisor output, then proceeds", async () => {
    const client = scriptedClient([
      "I am thinking about this without a proper format.",
      "DELEGATE: researcher\nTASK: Research topic",
      "Research notes here.",
      "FINAL: Done.",
    ]);

    const events = await collect(
      runOrchestration({ task: "Some task", max_iterations: 5 }, client),
    );

    expect(client.complete).toHaveBeenCalled();
    const finalEvent = events[events.length - 1];
    expect(finalEvent).toEqual({
      type: "final",
      output: "Done.",
      forced: false,
    });
  });

  it("defaults max_iterations to 5 when not provided", async () => {
    const client = scriptedClient(["FINAL: quick answer"]);

    const events = await collect(
      runOrchestration({ task: "Quick task" }, client),
    );

    const iterationEvent = events[0];
    expect(iterationEvent).toEqual({ type: "iteration", n: 1, max: 5 });
  });
});
