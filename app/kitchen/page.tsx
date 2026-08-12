"use client";

import { ArrowClockwise, Check, CookingPot, LockKey, Phone, X } from "@phosphor-icons/react";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { readJsonResponse } from "../response-json";

type KitchenLine = {
  dishId: string;
  name: string;
  native: string | null;
  quantity: number;
  unitPriceCents: number;
  choices: Record<string, string>;
  lineTotalCents: number;
};

type KitchenOrder = {
  orderNumber: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  requestedTime: string;
  notes: string;
  subtotalCents: number;
  pricingMode: string;
  createdAt: string;
  items: KitchenLine[];
};

const statusFlow = ["received", "accepted", "preparing", "ready", "completed"];

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function KitchenPage() {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async (submittedPin = pin) => {
    if (!submittedPin) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/kitchen/orders", {
        headers: { "x-kunduz-kitchen-pin": submittedPin },
      });
      const data = await readJsonResponse<{ orders?: KitchenOrder[]; error?: string }>(
        response,
        "The kitchen order service is unavailable. Refresh or contact the site manager.",
      );
      if (!response.ok) throw new Error(data.error ?? "Kitchen orders could not be loaded.");
      setOrders(data.orders ?? []);
      setUnlocked(true);
      window.sessionStorage.setItem("kunduz-kitchen-pin", submittedPin);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Kitchen orders could not be loaded.");
      setUnlocked(false);
    } finally {
      setLoading(false);
    }
  }, [pin]);

  useEffect(() => {
    const stored = window.sessionStorage.getItem("kunduz-kitchen-pin");
    if (!stored) return;
    const restore = window.setTimeout(() => {
      setPin(stored);
      void loadOrders(stored);
    }, 0);
    return () => window.clearTimeout(restore);
  }, [loadOrders]);

  useEffect(() => {
    if (!unlocked) return;
    const poll = window.setInterval(() => void loadOrders(), 20000);
    return () => window.clearInterval(poll);
  }, [loadOrders, unlocked]);

  const unlock = (event: FormEvent) => {
    event.preventDefault();
    void loadOrders();
  };

  const updateStatus = async (orderNumber: string, status: string) => {
    setError("");
    try {
      const response = await fetch("/api/kitchen/orders", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-kunduz-kitchen-pin": pin,
        },
        body: JSON.stringify({ orderNumber, status }),
      });
      const data = await readJsonResponse<{ error?: string }>(
        response,
        "The order status could not be updated. Refresh and try again.",
      );
      if (!response.ok) throw new Error(data.error ?? "Status could not be updated.");
      await loadOrders();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Status could not be updated.");
    }
  };

  if (!unlocked) {
    return (
      <main className="kitchen-lock">
        <Image src="/images/brand-lockup.png" alt="Kunduz Kabab" width={1200} height={769} priority />
        <LockKey size={34} />
        <p className="section-label">Staff only</p>
        <h1>Kunduz kitchen</h1>
        <p>Enter the private kitchen PIN to receive and manage direct pickup orders.</p>
        <form onSubmit={unlock}>
          <label htmlFor="kitchen-pin">Kitchen PIN</label>
          <input id="kitchen-pin" type="password" value={pin} onChange={(event) => setPin(event.target.value)} required />
          <button type="submit" disabled={loading}>{loading ? "Opening…" : "Open order queue"}</button>
        </form>
        {error ? <p className="kitchen-error" role="alert">{error}</p> : null}
      </main>
    );
  }

  return (
    <main className="kitchen-page">
      <header>
        <div>
          <p className="section-label">Direct orders</p>
          <h1>Kitchen queue</h1>
          <p>Keep this screen open. It checks for new orders every 20 seconds.</p>
        </div>
        <button type="button" onClick={() => void loadOrders()} disabled={loading}>
          <ArrowClockwise size={19} /> {loading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {error ? <p className="kitchen-error" role="alert">{error}</p> : null}
      <section className="kitchen-orders" aria-live="polite">
        {orders.length ? orders.map((order) => {
          const nextStatus = statusFlow[Math.min(statusFlow.indexOf(order.status) + 1, statusFlow.length - 1)];
          return (
            <article key={order.orderNumber} className={`kitchen-ticket status-${order.status}`}>
              <header>
                <div>
                  <span>{order.status}</span>
                  <h2>{order.orderNumber}</h2>
                </div>
                <time>{new Date(order.createdAt).toLocaleString()}</time>
              </header>
              <div className="kitchen-customer">
                <strong>{order.customerName}</strong>
                <a href={`tel:${order.customerPhone}`}><Phone size={17} /> {order.customerPhone}</a>
                <span>Pickup request: {order.requestedTime}</span>
              </div>
              <div className="kitchen-lines">
                {order.items.map((line) => (
                  <div key={`${order.orderNumber}-${line.dishId}-${JSON.stringify(line.choices)}`}>
                    <strong>{line.quantity} × {line.name}</strong>
                    {Object.values(line.choices).length ? <span>{Object.values(line.choices).join(" · ")}</span> : null}
                    <small>{money(line.lineTotalCents)}</small>
                  </div>
                ))}
              </div>
              {order.notes ? <p className="kitchen-note"><strong>Note:</strong> {order.notes}</p> : null}
              <footer>
                <div>
                  <span>Estimated subtotal</span>
                  <strong>{money(order.subtotalCents)}</strong>
                </div>
                {order.status !== "completed" && order.status !== "cancelled" ? (
                  <button type="button" onClick={() => void updateStatus(order.orderNumber, nextStatus)}>
                    {nextStatus === "completed" ? <Check size={18} /> : <CookingPot size={18} />}
                    Mark {nextStatus}
                  </button>
                ) : null}
                {order.status !== "cancelled" && order.status !== "completed" ? (
                  <button type="button" className="cancel-order" onClick={() => void updateStatus(order.orderNumber, "cancelled")}>
                    <X size={18} /> Cancel
                  </button>
                ) : null}
              </footer>
            </article>
          );
        }) : (
          <div className="kitchen-empty">
            <CookingPot size={46} />
            <h2>No orders are waiting.</h2>
            <p>New direct orders will appear here automatically.</p>
          </div>
        )}
      </section>
    </main>
  );
}
