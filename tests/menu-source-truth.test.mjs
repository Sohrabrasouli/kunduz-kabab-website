import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

const expectedMenu = [
  ["Bolani", "$14.99"], ["Manto", "$12.99"], ["Aushak", "$12.99"],
  ["Yogurt / Maust", "$3.99"], ["Uzbek Naan", "$2.50"],
  ["Bodinjon Borani", "$10.99"], ["Squash Kado Borani", "$10.99"],
  ["Aush", "$6.99"], ["Samosa", "$3.50"], ["Chicken Vegetable Soup", "$4.99"],
  ["Italian Salad", "$7.99"], ["Fruit Salad", "$10.99"], ["Shoor Nakhud", "$5.99"],
  ["Korma-E-Lobeya", "$8.99"], ["Tikka Kabob", "$17.99"],
  ["Combo Kabob Plate", "$18.99"], ["Chopan Kabob", "$18.99"], ["Chainaki", "$18.99"],
  ["Lamb Chops", "$20.99"], ["Shami Kabob", "$16.99"], ["Liver Kabob", "$19.99"],
  ["Fish Kabob", "$18.99"], ["Chicken Kabob", "$14.99"], ["Whole Chicken Kabob", "$25.99"],
  ["Fried Fish", "$18.99"], ["Chapli Kabob", "$16.99"], ["Quail Kabob", "$6.99"],
  ["Vegetable Kabob", "$14.99"], ["Whole Lamb Kabob", "Ask"], ["Kunduz Combo Plate", "$100"],
  ["Qabili Pallau", "$18.99"], ["Muling Pallau", "$22.99"], ["Pacha Pallau", "$18.99"],
  ["Uzbek Plov", "$16.99"], ["Chicken Biryani", "$16.99"], ["Lamb Dashi", "$18.99"],
  ["Lamb / Mutton Shinwari Karahi", "$16.99 / lb"], ["Chicken Shinwari Karahi", "$14.99 / lb"],
  ["Beef Burger", "$8.99"], ["Double Beef Burger", "$10.99"], ["Cheese Burger", "$6.99"],
  ["Turkish Wrap", "$11.99"], ["Afghan Burger", "$8.99"], ["Buffalo Chicken Wings", "$7.99"],
  ["Fries", "$3.99"], ["Firni", "$3.99"], ["Sheer Yakh", "$14.99"],
  ["Sheer Yakh Jhala", "$14.99"], ["Baklava", "$2.50"], ["Culcha", "$1.99"],
  ["Tea", "Ask"], ["Indian Chai", "Ask"], ["Yogurt Drink", "$3.99"],
  ["Carrot Fresh Juice", "$5.99"], ["Pomegranate Fresh Juice", "$9.99"],
  ["Mango Fresh Juice", "$10.99"], ["Banana Fresh Juice", "$10.99"],
];

function parseMenu(source) {
  const matches = source.matchAll(/name:\s*"([^"]+)"[\s\S]{0,180}?price:\s*"([^"]+)"/g);
  return [...matches].map((match) => [match[1], match[2]]);
}

test("the customer menu matches all 57 owner-supplied text-menu names and prices", async () => {
  const source = await readFile(new URL("app/menu-data.ts", root), "utf8");
  const actual = parseMenu(source);
  assert.equal(actual.length, 57);
  assert.deepEqual(actual, expectedMenu);
});

test("menu photography uses only verified Aman-approved dish mappings", async () => {
  const [orderData, finalCopy] = await Promise.all([
    readFile(new URL("app/order-data.ts", root), "utf8"),
    readFile(new URL("app/final-menu-copy.json", root), "utf8"),
  ]);
  const imagePaths = [...orderData.matchAll(/src:\s*"(\/images\/aman-menu\/[^"]+\.jpg)"/g)].map((match) => match[1]);
  assert.equal(new Set(imagePaths).size, 23);
  assert.equal(Object.keys(JSON.parse(finalCopy)).length, 57);
  assert.match(orderData, /photo\?\.src \?\? null/);
  assert.doesNotMatch(orderData, /images\/dishes\/verified|categoryImages|images\/menu\/menu-|visual ordering concept/i);
  assert.doesNotMatch(orderData, /"Lamb Chops"[\s\S]{0,120}src:/);
  assert.match(orderData, /"Qabili Pallau"[\s\S]{0,120}src:/);

  for (const imagePath of new Set(imagePaths)) {
    const file = new URL(`public${imagePath}`, root);
    await access(file);
    const details = await stat(file);
    assert.ok(details.size > 100_000, `${imagePath} is unexpectedly small`);
  }
});

test("known ambiguous or priced-by-weight dishes cannot be submitted as one-tap orders", async () => {
  const orderData = await readFile(new URL("app/order-data.ts", root), "utf8");
  for (const name of ["Aush", "Tikka Kabob", "Combo Kabob Plate", "Quail Kabob", "Cheese Burger"]) {
    assert.match(orderData, new RegExp(`"${name}"`));
  }
  assert.match(orderData, /price\.includes\("\/ lb"\)/);
  assert.match(orderData, /!advanceOrder && !requiresCall/);
});

test("unresolved owner facts and Clover activation remain explicit and locked", async () => {
  const [menu, clover, mapping, ownerFacts] = await Promise.all([
    readFile(new URL("app/menu-data.ts", root), "utf8"),
    readFile(new URL("lib/clover.ts", root), "utf8"),
    readFile(new URL("config/clover-menu-map.ts", root), "utf8"),
    readFile(new URL("OWNER-FACTS-TO-CONFIRM.md", root), "utf8"),
  ]);
  assert.equal((menu.match(/ownerReviewNote:/g) ?? []).length, 10);
  assert.match(clover, /readyForLivePayment: mode === "production" && missing\.length === 0/);
  assert.match(mapping, /\[dish\.id, null\]/);
  assert.match(ownerFacts, /Quail Kabob/);
  assert.match(ownerFacts, /Indian Chai/);
});
