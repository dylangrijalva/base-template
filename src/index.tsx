import { Hono } from "hono";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { ImageDescriptionService } from "./ai/image-description-service.js";
import type { DescribeResponse } from "./shared/api.js";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const env = parseEnv(readFileSync(".env", "utf8"));
if (!env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing from .env");
}

const imageDescriptionService = new ImageDescriptionService({
  apiKey: env.OPENAI_API_KEY,
  modelId: "gpt-5.4-mini",
});

const app = new Hono();

app.get("/", (ctx) => {
  return ctx.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Base Template</title>
        <script
          type="module"
          src={import.meta.env.PROD ? "/static/client.js" : "/src/client.tsx"}
        />
      </head>
      <body>
        <div id="root"></div>
      </body>
    </html>,
  );
});

app.post("/describe", async (ctx) => {
  if (ctx.req.header("content-type")?.startsWith("application/json")) {
    const body = await ctx.req.json<{ url?: unknown }>();

    if (typeof body.url !== "string" || !URL.canParse(body.url)) {
      return ctx.json({ error: "Body must include a valid `url`" }, 400);
    }

    const url = new URL(body.url);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return ctx.json({ error: "`url` must use http or https" }, 400);
    }

    const { description, usage } = await imageDescriptionService.describe(url);
    return ctx.json<DescribeResponse>({ ...description, usage });
  }

  const body = await ctx.req.parseBody();
  const image = body["image"];

  if (!(image instanceof File) || image.size === 0) {
    return ctx.json({ error: "Missing `image` file" }, 400);
  }
  if (!ALLOWED_TYPES.includes(image.type)) {
    return ctx.json(
      { error: `Unsupported image type. Allowed: ${ALLOWED_TYPES.join(", ")}` },
      400,
    );
  }
  if (image.size > MAX_FILE_SIZE) {
    return ctx.json({ error: "Image must be 10 MB or smaller" }, 413);
  }

  const bytes = new Uint8Array(await image.arrayBuffer());
  const { description, usage } = await imageDescriptionService.describe(bytes);
  return ctx.json<DescribeResponse>({ ...description, usage });
});

app.onError((err, ctx) => {
  console.error(err);
  return ctx.json({ error: err.message }, 500);
});

export default app;
