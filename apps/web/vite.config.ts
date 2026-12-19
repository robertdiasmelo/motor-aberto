import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const webRoot = fileURLToPath(new URL(".", import.meta.url));
const distDir = fileURLToPath(new URL("./dist", import.meta.url));

function listDistFiles(directory: string, base = directory): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...listDistFiles(fullPath, base));
    } else {
      files.push(relative(base, fullPath).split("\\").join("/"));
    }
  }
  return files;
}

function serviceWorkerSource(version: string, precacheUrls: string[]): string {
  return `// Gerado automaticamente no build do Motor Aberto — não editar em dist/.
const VERSION = ${JSON.stringify(version)};
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};
const PRECACHE = \`motor-aberto-precache-\${VERSION}\`;
const RUNTIME = \`motor-aberto-runtime-\${VERSION}\`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PRECACHE).then((cache) =>
      cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }))),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("motor-aberto-") && key !== PRECACHE && key !== RUNTIME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function navigationResponse(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(PRECACHE);
    const cached = await cache.match("/index.html", { ignoreVary: true });
    if (cached) return cached;
    return new Response(
      '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Motor Aberto — offline</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0f0f0f;color:#f2efe8;font-family:system-ui,sans-serif;text-align:center;padding:24px"><div><h1>Você está offline</h1><p>Conecte-se à internet uma vez para carregar o Motor Aberto neste aparelho.</p></div></body></html>',
      { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 503 },
    );
  }
}

async function modelResponse(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function assetResponse(request) {
  const cache = await caches.open(PRECACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    event.respondWith(navigationResponse(request));
    return;
  }

  if (url.pathname.startsWith("/models/") || url.pathname.startsWith("/catalog/")) {
    event.respondWith(modelResponse(request));
    return;
  }

  event.respondWith(assetResponse(request));
});
`;
}

/**
 * Gera `dist/sw.js` com precache versionado dos assets do shell e cache em
 * runtime para os GLBs de `/models/` (grandes demais para o precache inicial).
 */
function serviceWorkerPlugin(): Plugin {
  return {
    name: "motor-aberto-service-worker",
    apply: "build",
    closeBundle() {
      const allFiles = listDistFiles(distDir);
      const precacheFiles = allFiles
        .filter((file) => file !== "sw.js" && file !== "_headers")
        .filter((file) => !file.startsWith("models/"))
        .filter((file) => !file.startsWith("catalog/"))
        .filter((file) => !file.endsWith(".map"))
        .filter((file) => !file.endsWith(".txt"))
        .sort((a, b) => a.localeCompare(b));

      const hash = createHash("sha256");
      for (const file of precacheFiles) {
        hash.update(file);
        hash.update(readFileSync(join(distDir, file)));
      }
      const precacheUrls = precacheFiles.map((file) => `/${file}`);
      const sw = serviceWorkerSource(hash.digest("hex").slice(0, 12), precacheUrls);
      writeFileSync(join(distDir, "sw.js"), sw, "utf8");
    },
  };
}

export default defineConfig({
  root: webRoot,
  plugins: [react(), serviceWorkerPlugin()],
  resolve: {
    alias: {
      "@motor-aberto/schema": fileURLToPath(
        new URL("../../packages/schema/src/index.ts", import.meta.url),
      ),
    },
  },
  server: {
    fs: {
      allow: ["../.."],
    },
  },
});
