import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "dist", "client");
const outputRoot = path.join(projectRoot, ".github-pages");
const basePath = "/kunduz-kabab-website";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("pages-export", `${Date.now()}`);
const { default: worker } = await import(workerUrl.href);

const runtime = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};
const context = { waitUntil() {}, passThroughOnException() {} };

async function render(route) {
  const response = await worker.fetch(
    new Request(`https://sohrabrasouli.github.io${basePath}${route}`, {
      headers: { accept: "text/html" },
    }),
    runtime,
    context,
  );

  if (!response.ok) {
    throw new Error(`Could not render ${route}: ${response.status}`);
  }

  return response.text();
}

await rm(outputRoot, { recursive: true, force: true });
await cp(clientRoot, outputRoot, { recursive: true });

// Vinext emits compiled assets inside the configured base-path directory.
// GitHub Pages already mounts the branch root at that base path, so place the
// compiled directory at the branch root to avoid a duplicated URL segment.
const nestedBasePathRoot = path.join(outputRoot, basePath.slice(1));
await cp(path.join(nestedBasePathRoot, "_next"), path.join(outputRoot, "_next"), {
  recursive: true,
});
await rm(nestedBasePathRoot, { recursive: true, force: true });

const homeHtml = await render("/");
const orderHtml = await render("/order");

await mkdir(path.join(outputRoot, "order"), { recursive: true });
await writeFile(path.join(outputRoot, "index.html"), homeHtml);
await writeFile(path.join(outputRoot, "404.html"), homeHtml);
await writeFile(path.join(outputRoot, "order", "index.html"), orderHtml);
await writeFile(path.join(outputRoot, ".nojekyll"), "");

for (const removable of ["_headers", ".assetsignore"]) {
  await rm(path.join(outputRoot, removable), { force: true });
}

const exportedHome = await readFile(path.join(outputRoot, "index.html"), "utf8");
if (!exportedHome.includes(`${basePath}/_next/static/`)) {
  throw new Error("The GitHub Pages export is missing its base-path assets.");
}
if (!exportedHome.includes(`${basePath}/videos/kunduz-table-film-desktop.mp4`)) {
  throw new Error("The GitHub Pages export is missing its desktop film.");
}

process.stdout.write(`${outputRoot}\n`);
