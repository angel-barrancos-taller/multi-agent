import { ChatMessage, LLMClient } from "./types";

const MODEL = "openrouter/auto";

export interface OpenRouterClientOptions {
  apiKey: string;
  baseUrl: string;
}

export class OpenRouterClient implements LLMClient {
  constructor(private readonly options: OpenRouterClientOptions) {}

  async complete(messages: ChatMessage[]): Promise<string> {
    const response = await fetch(`${this.options.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, messages }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `OpenRouter request failed with status ${response.status}: ${body}`,
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      throw new Error("OpenRouter response did not contain message content");
    }

    return content.trim();
  }
}
