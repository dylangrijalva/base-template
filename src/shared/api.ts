import { z } from "zod";

const ImageDescription = z.object({
  title: z.string().describe("Short title for the image, at most 8 words"),
  description: z
    .string()
    .describe("Detailed, objective description of the image in 2-4 sentences"),
  altText: z
    .string()
    .describe("Concise accessible alt text, at most 125 characters"),
  tags: z
    .array(z.string())
    .describe("3 to 10 lowercase keywords describing the image"),
});

type ImageDescription = z.infer<typeof ImageDescription>;

const ImageDescriptionUsage = z.object({
  modelId: z.string(),
  inputTokens: z.number(),
  cachedInputTokens: z.number(),
  outputTokens: z.number(),
  costUsd: z.number().nullable(),
});

type ImageDescriptionUsage = z.infer<typeof ImageDescriptionUsage>;

const DescribeResponse = ImageDescription.extend({
  usage: ImageDescriptionUsage,
});

type DescribeResponse = z.infer<typeof DescribeResponse>;

const ErrorResponse = z.object({ error: z.string() });

type ErrorResponse = z.infer<typeof ErrorResponse>;

export {
  DescribeResponse,
  ErrorResponse,
  ImageDescription,
  ImageDescriptionUsage,
};
