// Renders resume/resume.html to public/resume.pdf with a Chromium-based
// browser that is already installed. No dependencies: it starts the browser
// headless, talks to it over the DevTools protocol, and closes it again.
//
// Usage: node resume/build.mjs [output.pdf]
// Set CHROME_PATH if the browser is not found automatically.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "resume.html");
const output = resolve(process.argv[2] ?? join(here, "..", "public", "resume.pdf"));

const candidates = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browserPath = candidates.find((path) => existsSync(path));
if (!browserPath) {
  console.error("No Chromium-based browser found. Set CHROME_PATH to one.");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "resume-pdf-"));
const browser = spawn(
  browserPath,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);

function cleanUp() {
  browser.kill("SIGKILL");
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // The browser can still hold the folder for a moment. Not worth failing on.
  }
}

const timeout = setTimeout(() => {
  console.error("Timed out waiting for the browser.");
  cleanUp();
  process.exit(1);
}, 60_000);

// The browser prints its DevTools address on stderr once it is ready.
const endpoint = await new Promise((resolveEndpoint, reject) => {
  let stderr = "";
  browser.stderr.on("data", (chunk) => {
    stderr += chunk;
    const match = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) resolveEndpoint(match[1]);
  });
  browser.on("exit", () => reject(new Error("The browser exited early.")));
});

const socket = new WebSocket(endpoint);
await new Promise((ready, reject) => {
  socket.addEventListener("open", ready, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 1;
const pending = new Map();
const listeners = new Set();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve: done, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else done(message.result);
  } else {
    for (const listener of listeners) listener(message);
  }
});

function send(method, params = {}, sessionId) {
  const id = nextId++;
  socket.send(JSON.stringify({ id, method, params, sessionId }));
  return new Promise((done, reject) => pending.set(id, { resolve: done, reject }));
}

function waitFor(method, sessionId) {
  return new Promise((done) => {
    const listener = (message) => {
      if (message.method === method && message.sessionId === sessionId) {
        listeners.delete(listener);
        done(message.params);
      }
    };
    listeners.add(listener);
  });
}

try {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  const loaded = waitFor("Page.loadEventFired", sessionId);
  await send("Page.navigate", { url: pathToFileURL(source).href }, sessionId);
  await loaded;
  // Page size and margins come from the @page rule in resume.html.
  const { data } = await send(
    "Page.printToPDF",
    { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false },
    sessionId,
  );
  writeFileSync(output, Buffer.from(data, "base64"));
  console.log(`Wrote ${output}`);
} finally {
  clearTimeout(timeout);
  socket.close();
  cleanUp();
}
