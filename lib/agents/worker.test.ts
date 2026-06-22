import { runWorker } from "./worker";
import { WORKER_SYSTEM_PROMPTS } from "./prompts";
import { LLMClient, WorkerExchange } from "../types";

function makeMockClient(response: string): LLMClient {
  return { complete: jest.fn().mockResolvedValue(response) };
}

describe("runWorker", () => {
  it("calls the client with the worker's system prompt and the task", async () => {
    const client = makeMockClient("  some result  ");

    const result = await runWorker(
      "researcher",
      "Find facts about owls",
      [],
      client,
    );

    expect(result).toBe("some result");
    expect(client.complete).toHaveBeenCalledTimes(1);

    const [messages] = (client.complete as jest.Mock).mock.calls[0];
    expect(messages[0]).toEqual({
      role: "system",
      content: WORKER_SYSTEM_PROMPTS.researcher,
    });
    expect(messages[1].role).toBe("user");
    expect(messages[1].content).toContain("Find facts about owls");
  });

  it("includes prior worker exchanges as context in the user message", async () => {
    const client = makeMockClient("draft text");
    const context: WorkerExchange[] = [
      {
        worker: "researcher",
        task: "Research owls",
        result: "Owls are nocturnal.",
      },
    ];

    await runWorker("writer", "Write a paragraph about owls", context, client);

    const [messages] = (client.complete as jest.Mock).mock.calls[0];
    expect(messages[1].content).toContain("Owls are nocturnal.");
    expect(messages[1].content).toContain("Write a paragraph about owls");
  });

  it("uses the correct system prompt per role", async () => {
    const client = makeMockClient("ok");
    await runWorker("reviewer", "Review the draft", [], client);
    const [messages] = (client.complete as jest.Mock).mock.calls[0];
    expect(messages[0].content).toBe(WORKER_SYSTEM_PROMPTS.reviewer);
  });
});
