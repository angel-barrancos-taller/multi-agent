import { NextRequest } from "next/server";

jest.mock("@/lib/orchestrator", () => ({
  runOrchestration: jest.fn(),
}));
jest.mock("@/lib/openrouter", () => ({
  OpenRouterClient: jest.fn().mockImplementation(() => ({})),
}));

import { runOrchestration } from "@/lib/orchestrator";
import { POST } from "./route";

function makeRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/run", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

async function* fakeEvents() {
  yield { type: "iteration", n: 1, max: 5 } as const;
  yield { type: "final", output: "done", forced: false } as const;
}

describe("POST /api/run", () => {
  const originalEnv = process.env.OPENROUTER_API_KEY;

  beforeEach(() => {
    process.env.OPENROUTER_API_KEY = "test-key";
    (runOrchestration as jest.Mock).mockReturnValue(fakeEvents());
  });

  afterEach(() => {
    process.env.OPENROUTER_API_KEY = originalEnv;
    jest.clearAllMocks();
  });

  it("returns 400 for missing task", async () => {
    const response = await POST(makeRequest({}));
    expect(response.status).toBe(400);
  });

  it("returns 400 for invalid JSON", async () => {
    const badRequest = new NextRequest("http://localhost/api/run", {
      method: "POST",
      body: "not json",
      headers: { "Content-Type": "application/json" },
    });
    const response = await POST(badRequest);
    expect(response.status).toBe(400);
  });

  it("streams SSE events for a valid task", async () => {
    const response = await POST(makeRequest({ task: "Tell me about owls" }));

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/event-stream");

    const text = await response.text();
    const events = text
      .split("\n\n")
      .filter((chunk) => chunk.trim().length > 0)
      .map((chunk) => JSON.parse(chunk.replace(/^data: /, "")));

    expect(events).toEqual([
      { type: "iteration", n: 1, max: 5 },
      { type: "final", output: "done", forced: false },
    ]);
  });
});
