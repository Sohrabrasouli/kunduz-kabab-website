import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the direct-order Kunduz restaurant website", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Kunduz Kabab \| Afghan Restaurant in Concord, CA<\/title>/i);
  assert.match(html, /Afghan restaurant in Concord\./);
  assert.match(html, /The Kunduz table/);
  assert.match(html, /Kabobs, rice, soup, Manto and shared plates/);
  assert.match(html, /View menu/);
  assert.match(html, /<h2 id="menu-title">Menu<\/h2>/);
  assert.match(html, /See the plate\. Read what it is\. Order without guessing\./);
  assert.match(html, /Pickup at 3399 Clayton Rd\. Payment is collected at the restaurant\./);
  assert.match(html, /A good place to begin/);
  assert.match(html, /Order Bolani/);
  assert.match(html, /Kunduz Kabab Bolani with yogurt/);
  assert.match(html, /Crisp Afghan flatbread filled with your choice/);
  assert.match(html, />Order</);
  assert.match(html, /View your order/);
  assert.match(html, /3399 Clayton Rd/);
  assert.match(html, /\(925\) 471-0033/);
  assert.doesNotMatch(html, /Explore 57 dishes|Find your next dish|Begin with three good decisions/i);
  assert.doesNotMatch(html, /Talk to your dish|Salaam, I|Meet Bolani and order/i);
  assert.doesNotMatch(html, /order\.online\/store|doordash\.com\/store\/kunduz-kabab-concord-26342398[^\s"<]*["<]/i);
  assert.doesNotMatch(html, /100% halal|halal restaurant/i);
});

test("keeps motion, menu, review evidence and direct-order boundaries", async () => {
  const [page, layout, styles, packageJson, orderData, orderExperience, orderStatus, kitchenPage, kitchenRoute, responseJson, schema, hosting, migration] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/order-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/order-experience.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/order/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/kitchen/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/kitchen/orders/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/response-json.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_yummy_mad_thinker.sql", import.meta.url), "utf8"),
  ]);

  await assert.rejects(access(new URL("app/_sites-preview", templateRoot)));
  assert.match(page, /activeCategory.*popular/);
  assert.doesNotMatch(page, /categoryItems\.slice\(0, 6\)|showAll|setShowAll/);
  assert.match(page, /kunduz-table-film-desktop\.mp4/);
  assert.match(page, /kunduz-table-film-mobile\.mp4/);
  assert.match(page, /autoPlay/);
  assert.match(page, /muted/);
  assert.match(page, /loop/);
  assert.match(page, /playsInline/);
  assert.match(page, /preload="auto"/);
  assert.match(page, /visibilitychange/);
  assert.match(page, /pageshow/);
  assert.doesNotMatch(page, /motion-button|Pause background film|Play background film|toggleMotion/);
  assert.match(page, /onTimeUpdate/);
  assert.match(page, /heroScenes\[activeHeroScene\]/);
  assert.match(page, /The Kunduz table/);
  assert.match(page, /Call with the date, time, guest count/);
  assert.doesNotMatch(page, /hero-order-orb|Explore \{totalDishes\} dishes/);
  assert.doesNotMatch(page, /order\.online|ORDER_URL/);
  assert.match(page, /setSelectedDish\(item\)/);
  assert.match(page, /Kunduz-Kabab-owner-review-menu\.pdf/);
  assert.match(page, /menu-dish-photo-pending/);
  assert.match(page, /OrderExperience/);
  assert.match(orderData, /Bolani: \["bologna"/);
  assert.match(orderData, /Public review evidence|sources\.restaurantji/);
  assert.match(orderData, /approvedDishPhotos/);
  assert.match(orderData, /images\/aman-menu\/bolani\.jpg/);
  assert.doesNotMatch(orderData, /images\/dishes\/verified|categoryImages|images\/menu\/menu-|conversation\.jpg/);
  assert.match(orderData, /orderable: priceCents !== null/);
  assert.match(orderExperience, /Kunduz pickup/);
  assert.match(orderExperience, /orderApiUrl\("\/api\/orders"\)/);
  assert.match(orderExperience, /Payment is collected at pickup/);
  assert.match(orderExperience, /See reviews or review Kunduz/);
  assert.doesNotMatch(orderExperience, /Visual ordering concept|supplied-menu preview/);
  assert.match(orderExperience, /Ask Kunduz about this dish/);
  assert.match(orderExperience, /Kunduz Kabab/);
  assert.match(orderExperience, /Owner confirmation needed/);
  assert.match(orderExperience, /Need help choosing/);
  assert.match(orderExperience, /Choose an option above/);
  assert.match(orderExperience, /Pickup confirmation/);
  assert.match(orderExperience, /restoreCanonicalCart/);
  assert.doesNotMatch(orderExperience, /This test order is stored|private kitchen queue/);
  assert.doesNotMatch(orderExperience, /Ask the dish|Talk to your dish|Salaam, I/);
  assert.doesNotMatch(orderData, /I(?:’|')m (?:Bolani|Manto|Qabili|Muling|Tikka|Chicken|Chapli|Lamb|the Kunduz|Uzbek)/);
  assert.match(orderExperience, /activeDialogRef/);
  assert.match(orderStatus, /Check your order/);
  assert.match(kitchenPage, /Kitchen queue/);
  assert.match(kitchenRoute, /KUNDUZ_KITCHEN_PIN/);
  assert.match(kitchenRoute, /allowedStatuses/);
  assert.match(responseJson, /fallbackMessage/);
  assert.match(schema, /sqliteTable\("orders"/);
  assert.match(schema, /pricingMode/);
  assert.match(hosting, /"d1": "DB"/);
  assert.match(migration, /CREATE TABLE `orders`/);
  assert.match(layout, /Kunduz Kabab \| Afghan Restaurant in Concord, CA/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(styles, /\.motion-button/);
  assert.doesNotMatch(styles, /\.hero-film\s*\{\s*visibility:\s*hidden/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /@media \(max-width: 560px\)[\s\S]*?grid-template-columns:\s*108px minmax\(0, 1fr\)/);
  assert.match(styles, /\.menu-dish-photo img[\s\S]*?object-fit:\s*contain/);
  assert.match(styles, /\.dish-dialog/);
  assert.match(styles, /\.checkout-dialog/);
  assert.match(packageJson, /@phosphor-icons\/react/);
});
