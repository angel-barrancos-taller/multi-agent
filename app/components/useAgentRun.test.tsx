import { renderHook, act, waitFor } from "@testing-library/react";
import { useAgentRun } from "@/lib/useAgentRun";

function makeStreamingResponse(chunks: string[]) {
  let index = 0;
  return {
    ok: true,
    body: {
      getReader() {
        return {
          async read() {
            if (index >= chunks.length) {
              return { done: true, value: undefined };
            }
            const value = new TextEncoder().encode(chunks[index]);
            index += 1;
            return { done: false, value };
          },
        };
      },
    },
  };
}

describe("useAgentRun", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("starts with no events and not running", () => {
    const { result } = renderHook(() => useAgentRun());
    expect(result.current.events).toEqual([]);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("accumulates parsed SSE events from the stream and sets isRunning false when done", async () => {
    const event1 = { type: "iteration", n: 1, max: 5 };
    const event2 = { type: "final", output: "done", forced: false };
    const sse = `data: ${JSON.stringify(event1)}\n\ndata: ${JSON.stringify(event2)}\n\n`;

    (global.fetch as jest.Mock).mockResolvedValue(makeStreamingResponse([sse]));

    const { result } = renderHook(() => useAgentRun());

    act(() => {
      result.current.run("Tell me about owls", 5);
    });

    expect(result.current.isRunning).toBe(true);

    await waitFor(() => expect(result.current.isRunning).toBe(false));

    expect(result.current.events).toEqual([event1, event2]);
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/run",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ task: "Tell me about owls", max_iterations: 5 }),
      }),
    );
  });

  it("sets an error when the response is not ok", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });

    const { result } = renderHook(() => useAgentRun());

    act(() => {
      result.current.run("Some task", 5);
    });

    await waitFor(() => expect(result.current.isRunning).toBe(false));
    expect(result.current.error).toMatch(/500/);
  });

  it("resets events on a new run", async () => {
    const event1 = { type: "final", output: "first", forced: false };
    (global.fetch as jest.Mock).mockResolvedValue(
      makeStreamingResponse([`data: ${JSON.stringify(event1)}\n\n`]),
    );

    const { result } = renderHook(() => useAgentRun());

    act(() => {
      result.current.run("Task one", 5);
    });
    await waitFor(() => expect(result.current.isRunning).toBe(false));
    expect(result.current.events).toEqual([event1]);

    act(() => {
      result.current.run("Task two", 5);
    });
    expect(result.current.events).toEqual([]);
  });
});
