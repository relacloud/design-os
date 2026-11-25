// @vitest-environment jsdom
import { act, createElement, type ReactNode, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createServer, type Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPage, createRuntimeDataCache } from "@designos/core";
import type { DesignDocument, PageDocument, RuntimeResolveTrigger } from "@designos/core";
import { Render } from "../components/Render";
import { useDesignOSAction } from "./runtime-action-context";

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

async function flush() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
}
async function waitForText(text: string) {
  for (let i = 0; i < 40; i += 1) {
    if (container.textContent?.includes(text)) return;
    await flush();
  }
  throw new Error(`Timed out waiting for '${text}', got: ${container.textContent}`);
}

function Card({ title, designosRuntime }: { title: string; designosRuntime: { status: string; authoredProps: Record<string, unknown>; resolvedProps: Record<string, unknown> } }) {
  return createElement("div", { "data-testid": "card" }, `${title}|${designosRuntime.status}|${String(designosRuntime.authoredProps.query ?? "")}|${String(designosRuntime.resolvedProps.title ?? "")}`);
}
function Host({ children, slots }: { children?: ReactNode; slots?: Record<string, ReactNode> }) {
  return createElement("section", null, children, slots?.body);
}
const components = { Card, Host };
const design: DesignDocument = { schemaVersion: "1", siteId: "site-1", tokens: {} };
function basePage(query = "first"): PageDocument {
  const page = createPage("Runtime data test");
  page.root = { id: "root", type: "Host", props: {}, children: [{ id: "card", type: "Card", props: { query, title: "Authored" }, children: [] }] };
  return page;
}

function cardInSlot(parentId: string, query = "first"): PageDocument {
  const page = createPage("Move test");
  page.root = {
    id: "root", type: "Host", props: {}, children: [
      { id: "left", type: "Host", props: {}, children: [], slots: { body: parentId === "left" ? [{ id: "card", type: "Card", props: { query, title: "Authored" }, children: [] }] : [] } },
      { id: "right", type: "Host", props: {}, children: [], slots: { body: parentId === "right" ? [{ id: "card", type: "Card", props: { query, title: "Authored" }, children: [] }] : [] } },
    ],
  };
  return page;
}

describe("optional runtime resolver lifecycle", () => {
  it("resolves initially, on props change, on movement, and when explicitly forced", async () => {
    const triggers: RuntimeResolveTrigger[] = [];
    const resolver = vi.fn(async ({ trigger, authoredProps }: { trigger: RuntimeResolveTrigger; authoredProps: Readonly<Record<string, unknown>> }) => {
      triggers.push(trigger);
      return { title: `Resolved ${String(authoredProps.query)} ${trigger}` };
    });
    const render = (data: PageDocument, refreshKey = 0) => createElement(Render, {
      page: data, design, components, resolvers: { Card: resolver }, resolverRefreshKey: refreshKey,
    });

    await act(async () => root.render(render(basePage())));
    await waitForText("Resolved first initial");
    await act(async () => root.render(render(basePage("second"))));
    await waitForText("Resolved second props-change");
    await act(async () => root.render(render(cardInSlot("left", "second"))));
    await waitForText("Resolved second move");
    await act(async () => root.render(render(cardInSlot("left", "second"), 1)));
    await waitForText("Resolved second forced");
    expect(triggers).toEqual(["initial", "props-change", "move", "forced"]);
    expect(container.textContent).toContain("Resolved second forced|ready|second|Resolved second forced");
  });

  it("aborts stale requests and never lets their late values replace fresh output", async () => {
    let releaseOld!: (value: { title: string }) => void;
    let oldSignal: AbortSignal | undefined;
    const resolver = ({ authoredProps, signal }: { authoredProps: Readonly<Record<string, unknown>>; signal: AbortSignal }) => {
      if (authoredProps.query === "old") {
        oldSignal = signal;
        return new Promise<{ title: string }>((resolve) => { releaseOld = resolve; });
      }
      return Promise.resolve({ title: "Fresh" });
    };
    await act(async () => root.render(createElement(Render, { page: basePage("old"), design, components, resolvers: { Card: resolver } })));
    await act(async () => root.render(createElement(Render, { page: basePage("new"), design, components, resolvers: { Card: resolver } })));
    await waitForText("Fresh");
    expect(oldSignal?.aborted).toBe(true);
    await act(async () => { releaseOld({ title: "Stale" }); await Promise.resolve(); });
    expect(container.textContent).toContain("Fresh");
    expect(container.textContent).not.toContain("Stale");
  });

  it("keeps authored values on resolver errors and reports the failure", async () => {
    const onResolutionError = vi.fn();
    await act(async () => root.render(createElement(Render, {
      page: basePage(), design, components,
      resolvers: { Card: async () => { throw new Error("service unavailable"); } },
      onResolutionError,
    })));
    await waitForText("Authored|error|first|");
    expect(onResolutionError).toHaveBeenCalledOnce();
    expect(onResolutionError.mock.calls[0][0].message).toBe("service unavailable");
    expect(onResolutionError.mock.calls[0].slice(1)).toEqual(["card", "Card"]);
  });

  it("uses only an opted-in cache and bypasses or invalidates entries explicitly", async () => {
    const cache = createRuntimeDataCache({ maxEntries: 5 });
    const resolver = vi.fn(async () => ({ title: `cached-${resolver.mock.calls.length}` }));
    const renderPage = (data: PageDocument, resolverRefreshKey = 0) => createElement(Render, {
      page: data, design, components, resolvers: { Card: { resolve: resolver, cache, cacheTtlMs: 60_000 } }, resolverRefreshKey,
    });
    const emptyPage = basePage();
    emptyPage.root.children = [];
    await act(async () => root.render(renderPage(basePage())));
    await waitForText("cached-1");
    await act(async () => root.render(renderPage(emptyPage)));
    await act(async () => root.render(renderPage(basePage())));
    await waitForText("cached-1");
    expect(resolver).toHaveBeenCalledTimes(1);
    await act(async () => root.render(renderPage(basePage(), 1)));
    await waitForText("cached-2");
    expect(resolver).toHaveBeenCalledTimes(2);
    cache.invalidate();
    await act(async () => root.render(renderPage(emptyPage, 1)));
    await act(async () => root.render(renderPage(basePage(), 1)));
    await waitForText("cached-3");
    expect(resolver).toHaveBeenCalledTimes(3);
  });
});

function SubmitForm() {
  const dispatch = useDesignOSAction();
  const [result, setResult] = useState("idle");
  const [email, setEmail] = useState("person@example.test");
  return createElement("form", { onSubmit: async (event: { preventDefault(): void }) => {
    event.preventDefault();
    const response = await dispatch({ name: "lead.submit", payload: { email } });
    setResult(response.ok ? "submitted" : `error:${response.code}:${response.error}`);
  } }, createElement("input", { "aria-label": "Email", value: email, onChange: (event: { target: { value: string } }) => setEmail(event.target.value) }), createElement("button", { type: "submit" }, "Submit"), createElement("output", null, result));
}

describe("host action integration boundary", () => {
  it("fails closed when an action component has no dispatcher", async () => {
    const data = createPage("No action host");
    data.root = { id: "form", type: "SubmitForm", props: {}, children: [] };
    await act(async () => root.render(createElement(Render, { page: data, design, components: { SubmitForm } })));
    const button = container.querySelector("button");
    if (!button) throw new Error("Submit button did not render");
    await act(async () => { button.click(); await Promise.resolve(); });
    await waitForText("error:ACTION_UNAVAILABLE:No host action dispatcher is configured");
  });

  it("dispatches a validated submit payload to a test HTTP service without putting secrets in page data", async () => {
    let server: Server;
    let baseUrl = "";
    const received: unknown[] = [];
    server = createServer((request, response) => {
      let body = "";
      request.on("data", (chunk) => { body += chunk; });
      request.on("end", () => {
        const payload = JSON.parse(body) as { email?: unknown };
        received.push(payload);
        if (typeof payload.email !== "string" || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
          response.writeHead(422, { "content-type": "application/json" });
          response.end(JSON.stringify({ error: "A valid email is required" }));
          return;
        }
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify({ accepted: true }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test service did not bind a TCP port");
    baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      const data = basePage();
      data.root = { id: "form", type: "SubmitForm", props: {}, children: [] };
      const dispatcher = async (request: { name: string; payload: unknown; nodeId: string; componentType: string }) => {
        if (request.name !== "lead.submit") return { ok: false as const, error: "Unknown action" };
        const response = await fetch(`${baseUrl}/submit`, {
          method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request.payload),
        });
        if (!response.ok) return { ok: false as const, error: "Submission failed", code: "VALIDATION_FAILED" };
        return { ok: true as const, data: await response.json() };
      };
      await act(async () => root.render(createElement(Render, {
        page: data, design, components: { SubmitForm }, actionDispatcher: dispatcher,
      })));
      const button = container.querySelector("button");
      if (!button) throw new Error("Submit button did not render");
      await act(async () => { button.click(); await new Promise((resolve) => setTimeout(resolve, 20)); });
      await waitForText("submitted");
      const email = container.querySelector<HTMLInputElement>("input[aria-label='Email']")!;
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        setter.call(email, "not-an-email");
        email.dispatchEvent(new Event("input", { bubbles: true }));
        email.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await act(async () => { button.click(); await new Promise((resolve) => setTimeout(resolve, 20)); });
      await waitForText("error:VALIDATION_FAILED:Submission failed");
      expect(received).toEqual([{ email: "person@example.test" }, { email: "not-an-email" }]);
      expect(data.root.props).toEqual({});
      expect(JSON.stringify(data)).not.toContain("secret");
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });
});
