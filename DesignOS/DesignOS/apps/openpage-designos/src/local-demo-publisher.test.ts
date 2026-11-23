import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";

const page = {
  version: "1.1.0",
  meta: { title: "Publisher test" },
  root: { id: "root", type: "Page", props: {}, children: [] },
};

const records = new Map<string, string>();
const browserWindow = {
  localStorage: {
    getItem(key: string) { return records.get(key) ?? null; },
    setItem(key: string, value: string) { records.set(key, value); },
    removeItem(key: string) { records.delete(key); },
    clear() { records.clear(); },
    key(index: number) { return [...records.keys()][index] ?? null; },
    get length() { return records.size; },
  },
} as unknown as Window;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

beforeEach(() => {
  records.clear();
  Object.defineProperty(globalThis, "window", { value: browserWindow, configurable: true });
});

afterEach(() => {
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else Reflect.deleteProperty(globalThis, "window");
});

describe("local demo publisher", () => {
  it("stores a neutral page snapshot and returns a revision for the next publish", async () => {
    const publisher = createLocalDemoPublisher("openpage-test");
    const first = await publisher.publish({ page, pageId: "starter" });

    expect(first.revision).toBe("local-1");
    expect(readLocalDemoRevision("openpage-test", "starter")).toBe(first.revision);
    const stored = JSON.parse(records.get("designos:local-demo-published:openpage-test:starter")!);
    expect(stored.page).toEqual(page);
    expect(stored.pageId).toBe("starter");

    const second = await publisher.publish({ page, pageId: "starter", expectedRevision: first.revision });
    expect(second.revision).toBe("local-2");
  });

  it("rejects a stale expected revision without overwriting the latest page", async () => {
    const publisher = createLocalDemoPublisher("openpage-test");
    await publisher.publish({ page, pageId: "starter" });
    const latestPage = { ...page, meta: { title: "Latest" } };
    await publisher.publish({ page: latestPage, pageId: "starter", expectedRevision: "local-1" });

    await expect(publisher.publish({ page, pageId: "starter", expectedRevision: "local-1" }))
      .rejects.toThrow("newer published revision");

    const stored = JSON.parse(records.get("designos:local-demo-published:openpage-test:starter")!);
    expect(stored.page.meta.title).toBe("Latest");
    expect(stored.revision).toBe("local-2");
  });
});
