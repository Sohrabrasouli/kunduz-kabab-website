import { env } from "cloudflare:workers";
import { cloverCatalogProgress } from "../config/clover-menu-map";

export type CloverMode = "disabled" | "sandbox" | "production";

function configured(name: string) {
  const value = env[name as keyof typeof env];
  return typeof value === "string" && value.trim().length > 0;
}

export function getCloverReadiness() {
  const rawMode = String(env.CLOVER_MODE ?? "disabled").toLocaleLowerCase();
  const mode: CloverMode = rawMode === "sandbox" || rawMode === "production"
    ? rawMode
    : "disabled";
  const catalog = cloverCatalogProgress();

  const requirements = {
    merchantAuthorized: configured("CLOVER_MERCHANT_ID") && configured("CLOVER_PRIVATE_TOKEN"),
    publicPaymentKey: configured("CLOVER_PUBLIC_ACCESS_KEY"),
    pickupOrderType: configured("CLOVER_PICKUP_ORDER_TYPE_ID"),
    webhookSecret: configured("CLOVER_WEBHOOK_SECRET"),
    catalogMapped: catalog.complete,
  };

  const missing = Object.entries(requirements)
    .filter(([, ready]) => !ready)
    .map(([requirement]) => requirement);

  return {
    mode,
    enabled: mode !== "disabled",
    readyForLivePayment: mode === "production" && missing.length === 0,
    requirements,
    catalog,
    missing,
  };
}

export function requireCloverCheckoutReadiness() {
  const readiness = getCloverReadiness();
  if (!readiness.readyForLivePayment) {
    throw new Error(
      `Clover checkout is locked until owner authorization is complete: ${readiness.missing.join(", ") || "production mode"}.`,
    );
  }
  return readiness;
}
