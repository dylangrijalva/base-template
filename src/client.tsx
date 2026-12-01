/** @jsxImportSource hono/jsx/dom */
import { useState } from "hono/jsx";
import { render } from "hono/jsx/dom";
import { DescribeResponse, ErrorResponse } from "./shared/api.js";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; result: DescribeResponse };

function formatUsage({ usage }: DescribeResponse) {
  const cost = usage.costUsd === null ? "cost unknown" : `$${usage.costUsd.toFixed(5)}`;
  return `${usage.modelId} · ${usage.inputTokens} in (${usage.cachedInputTokens} cached) / ${usage.outputTokens} out · ${cost}`;
}

function App() {
  const [state, setState] = useState<State>({ status: "idle" });

  const onSubmit = async (event: Event) => {
    event.preventDefault();
    setState({ status: "loading" });

    const form = event.currentTarget as HTMLFormElement;
    const response = await fetch("/describe", { method: "POST", body: new FormData(form) });

    const body: unknown = await response.json();

    if (!response.ok) {
      const error = ErrorResponse.safeParse(body);
      setState({
        status: "error",
        message: error.success ? error.data.error : `Request failed (${response.status})`,
      });
      return;
    }

    const result = DescribeResponse.safeParse(body);
    if (!result.success) {
      setState({ status: "error", message: "Unexpected response from the server" });
      return;
    }

    setState({ status: "done", result: result.data });
  };

  return (
    <main>
      <h1>Describe an image</h1>
      <form onSubmit={onSubmit}>
        <input type="file" name="image" accept="image/*" required />
        <button type="submit" disabled={state.status === "loading"}>
          Describe
        </button>
      </form>

      {state.status === "loading" && <p>Describing...</p>}
      {state.status === "error" && <p style={{ color: "crimson" }}>{state.message}</p>}
      {state.status === "done" && (
        <section>
          <h2>{state.result.title}</h2>
          <p>{state.result.description}</p>
          <p>
            <strong>Alt text:</strong> {state.result.altText}
          </p>
          <p>
            <strong>Tags:</strong> {state.result.tags.join(", ")}
          </p>
          <p>
            <strong>Usage:</strong> {formatUsage(state.result)}
          </p>
        </section>
      )}
    </main>
  );
}

render(<App />, document.getElementById("root")!);
