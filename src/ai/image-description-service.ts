import { createOpenAI } from "@ai-sdk/openai";
import { generateText, Output, type LanguageModel } from "ai";
import {
  ImageDescription,
  type ImageDescriptionUsage,
} from "../shared/api.js";

const INSTRUCTIONS =
  "You describe images accurately and objectively. " +
  "Describe only what is visible. " +
  "Do not speculate about the identities of real people.";

const PRICES_PER_MILLION: Record<
  string,
  { input: number; cachedInput: number; output: number }
> = {
  "gpt-5.4-mini": { input: 0.75, cachedInput: 0.075, output: 4.5 },
};

type ImageDescriptionResult = {
  description: ImageDescription;
  usage: ImageDescriptionUsage;
};

type ImageDescriptionServiceOptions = {
  apiKey: string;
  modelId?: string;
};

class ImageDescriptionService {
  readonly #modelId: string;
  readonly #model: LanguageModel;

  constructor({
    apiKey,
    modelId = "gpt-5.4-mini",
  }: ImageDescriptionServiceOptions) {
    this.#modelId = modelId;
    this.#model = createOpenAI({ apiKey })(modelId);
  }

  async describe(image: URL | Uint8Array): Promise<ImageDescriptionResult> {
    const result = await generateText({
      model: this.#model,
      instructions: INSTRUCTIONS,
      output: Output.object({ schema: ImageDescription }),
      include: { responseBody: true },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Describe this image." },
            { type: "file", mediaType: "image", data: image },
          ],
        },
      ],
    });

    console.dir(result.response.body, { depth: null });

    const inputTokens = result.usage.inputTokens ?? 0;
    const cachedInputTokens =
      result.usage.inputTokenDetails.cacheReadTokens ?? 0;
    const outputTokens = result.usage.outputTokens ?? 0;

    const prices = PRICES_PER_MILLION[this.#modelId];
    const costUsd = prices
      ? ((inputTokens - cachedInputTokens) * prices.input +
          cachedInputTokens * prices.cachedInput +
          outputTokens * prices.output) /
        1_000_000
      : null;

    return {
      description: result.output,
      usage: {
        modelId: this.#modelId,
        inputTokens,
        cachedInputTokens,
        outputTokens,
        costUsd,
      },
    };
  }
}

export { ImageDescriptionService };
export type { ImageDescriptionResult, ImageDescriptionServiceOptions };
