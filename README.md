## Overview

A basic toy/playground application using Hono that serves a React application. Nothing crazy, I use it just try some new stuff such as testing APIs, try AI-powered services, etc.

## Image description

Upload an image and get back a title, description, alt text, tags, and the token usage and cost of the request. It uses the [AI SDK](https://ai-sdk.dev) with OpenAI (`gpt-5.4-mini`) and structured output validated with Zod.

- `POST /describe` accepts a multipart `image` file (png, jpeg, webp, gif, up to 10 MB) or JSON `{ "url": "https://..." }`.
- `/` serves a small upload form built with `hono/jsx/dom`.

## Getting started

```sh
pnpm install
cp .env.example .env   # add your OPENAI_API_KEY
pnpm dev               # http://localhost:3000
```

| Script | Description |
| --- | --- |
| `pnpm dev` | Vite dev server running the Hono app |
| `pnpm build` | Builds the client and the server into `dist/` |
| `pnpm start` | Runs the production build |
| `pnpm typecheck` | Type-checks the project |
