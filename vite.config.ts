import build from "@hono/vite-build/node";
import devServer from "@hono/vite-dev-server";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  if (mode === "client") {
    return {
      build: {
        rollupOptions: {
          input: "./src/client.tsx",
          output: { entryFileNames: "static/client.js" },
        },
      },
    };
  }

  return {
    server: { port: 3000 },
    build: { emptyOutDir: false },
    plugins: [
      devServer({ entry: "src/index.tsx" }),
      build({ entry: "src/index.tsx", port: 3000, staticRoot: "./dist" }),
    ],
  };
});
