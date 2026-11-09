import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const root = new URL("../../../", import.meta.url).pathname;
const server = spawn("pnpm", ["--filter", "openpage-designos", "exec", "vite", "--host", "127.0.0.1", "--port", "4179", "--strictPort"], {
  cwd: root,
  detached: true,
  stdio: ["ignore", "pipe", "pipe"],
});
let serverOutput = "";
server.stdout.on("data", (chunk) => { serverOutput += chunk; });
server.stderr.on("data", (chunk) => { serverOutput += chunk; });
let browser;

try {
  let ready = false;
  for (let i = 0; i < 80; i += 1) {
    if (server.exitCode !== null) throw new Error(`Vite exited early:\n${serverOutput}`);
    try {
      const response = await fetch("http://127.0.0.1:4179/slot-dnd-test.html");
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  if (!ready) throw new Error(`Vite did not become ready:\n${serverOutput}`);

  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("404 (Not Found)")) errors.push(message.text());
  });
  await page.goto("http://127.0.0.1:4179/slot-dnd-test.html", { waitUntil: "networkidle" });
  if (await page.getByText("Fixture host").count() === 0) {
    throw new Error(`Fixture did not mount. Browser errors: ${errors.join("\n")}\nBody: ${await page.locator("body").innerText()}`);
  }
  await page.getByText("Fixture host").waitFor();

  await page.getByRole("button", { name: "Components" }).click();
  const source = page.getByRole("button", { name: /Text/ }).first();
  const target = page.getByLabel("Drop into Body").first();
  await source.scrollIntoViewIfNeeded();
  await target.scrollIntoViewIfNeeded();
  const from = await source.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error("Could not measure component source and slot target.");

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 10, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 20 });
  await page.mouse.up();

  await page.getByTestId("slot-text").waitFor({ timeout: 5000 });
  const renderedText = await page.getByTestId("slot-text").textContent();
  if (renderedText !== "New text") throw new Error(`Unexpected rendered slot child: ${renderedText}`);
  if (errors.length) throw new Error(`Browser errors:\n${errors.join("\n")}`);

  const recoveryPage = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  await recoveryPage.addInitScript(() => {
    localStorage.setItem("designos-page", JSON.stringify({
      version: "9.0.0", meta: { title: "Future saved page" },
      root: { id: "future-root", type: "Page", props: {}, children: [] },
    }));
  });
  await recoveryPage.goto("http://127.0.0.1:4179/slot-dnd-test.html", { waitUntil: "networkidle" });
  await recoveryPage.getByRole("alert").waitFor();
  const [download] = await Promise.all([
    recoveryPage.waitForEvent("download"),
    recoveryPage.getByRole("button", { name: "Download saved data" }).click(),
  ]);
  if (download.suggestedFilename() !== "designos-saved-page-recovery.json") throw new Error("Recovery download filename mismatch.");
  let confirmationSeen = false;
  recoveryPage.on("dialog", async (dialog) => { confirmationSeen = true; await dialog.accept(); });
  await recoveryPage.getByRole("button", { name: "Discard saved data and start fresh" }).click();
  await recoveryPage.getByRole("alert").waitFor({ state: "detached" });
  const remaining = await recoveryPage.evaluate(() => localStorage.getItem("designos-page"));
  if (confirmationSeen !== true || remaining !== null) throw new Error("Recovery reset did not require confirmation and clear the saved source.");
  console.log("PASS: Chromium verified real slot drop/render plus recovery download and explicitly confirmed fresh-start reset.");
} finally {
  await browser?.close();
  try { process.kill(-server.pid, "SIGTERM"); } catch {}
  server.stdout.destroy();
  server.stderr.destroy();
}
