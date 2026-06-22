import { OpenRouterClient } from "./openrouter";

describe("OpenRouterClient", () => {
  const messages = [
    { role: "system" as const, content: "You are helpful." },
    { role: "user" as const, content: "Hi" },
  ];

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("sends the expected request shape", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Hello there" } }],
      }),
    });

    const client = new OpenRouterClient({
      apiKey: "test-key",
      baseUrl: "https://openrouter.ai/api/v1",
    });

    const result = await client.complete(messages);

    expect(result).toBe("Hello there");
    expect(global.fetch).toHaveBeenCalledTimes(1);

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer test-key");
    expect(init.headers["Content-Type"]).toBe("application/json");

    const body = JSON.parse(init.body);
    expect(body.model).toBe("openrouter/auto");
    expect(body.messages).toEqual(messages);
  });

  it("trims whitespace from the returned content", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "  padded  \n" } }],
      }),
    });

    const client = new OpenRouterClient({ apiKey: "k", baseUrl: "https://x" });
    const result = await client.complete(messages);
    expect(result).toBe("padded");
  });

  it("throws when the HTTP response is not ok", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => "server exploded",
    });

    const client = new OpenRouterClient({ apiKey: "k", baseUrl: "https://x" });
    await expect(client.complete(messages)).rejects.toThrow(/500/);
  });

  it("throws when response has no choices", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [] }),
    });

    const client = new OpenRouterClient({ apiKey: "k", baseUrl: "https://x" });
    await expect(client.complete(messages)).rejects.toThrow();
  });
});
