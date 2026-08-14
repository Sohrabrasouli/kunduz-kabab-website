import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const basePath = "/kunduz-kabab-website";

test("GitHub Pages export keeps the restaurant assets and order journey", async () => {
  const [home, order, apiRoute, apiClient] = await Promise.all([
    readFile(new URL(".github-pages/index.html", root), "utf8"),
    readFile(new URL(".github-pages/order/index.html", root), "utf8"),
    readFile(new URL("app/api/orders/route.ts", root), "utf8"),
    readFile(new URL("app/order-api.ts", root), "utf8"),
  ]);

  assert.match(home, new RegExp(`${basePath}/_next/static/`));
  assert.match(home, new RegExp(`${basePath}/videos/kunduz-table-film-mobile\\.mp4`));
  assert.match(home, new RegExp(`${basePath}/images/aman-menu/bolani\\.jpg`));
  assert.match(home, new RegExp(`${basePath}/images/aman-menu/qabili-pallau\\.jpg`));
  assert.match(home, /Kunduz Kabab Bolani with yogurt/);
  assert.match(home, /See the plate\. Read what it is\. Order without guessing\./);
  assert.doesNotMatch(home, /images\/dishes\/verified/);
  assert.match(home, /Afghan restaurant in Concord\./);
  assert.match(order, /Check your order/);
  assert.match(order, new RegExp(`${basePath}/images/brand-lockup\\.png`));
  assert.match(home, new RegExp(`href="${basePath}/order"`));
  assert.match(home, new RegExp(`href="${basePath}/favicon\\.png"`));
  assert.match(
    home,
    /https:\/\/sohrabrasouli\.github\.io\/kunduz-kabab-website\/images\/gallery\/hero-table-film-desktop\.jpg/,
  );
  assert.doesNotMatch(home, /\/_next\/image\?url=/);
  assert.doesNotMatch(home, /http:\/\/localhost/);
  assert.match(apiRoute, /access-control-allow-origin/);
  assert.match(apiRoute, /https:\/\/sohrabrasouli\.github\.io/);
  assert.match(apiClient, /kunduz-kabab-concord\.sohrb\.chatgpt\.site/);

  await Promise.all([
    access(new URL(".github-pages/.nojekyll", root)),
    access(new URL(".github-pages/_next/static", root)),
    access(new URL(".github-pages/favicon.png", root)),
    access(new URL(".github-pages/videos/kunduz-table-film-desktop.mp4", root)),
    access(new URL(".github-pages/images/aman-menu/bolani.jpg", root)),
    access(new URL(".github-pages/images/aman-menu/kunduz-combo-plate.jpg", root)),
    access(new URL(".github-pages/images/aman-menu/qabili-pallau.jpg", root)),
    access(new URL(".github-pages/downloads/Kunduz-Kabab-owner-review-menu.pdf", root)),
  ]);
});
