"use client";

import { ArrowLeft, ArrowRight, CheckCircle, Clock, Phone } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { orderApiUrl } from "../order-api";
import { readJsonResponse } from "../response-json";
import { sitePath } from "../site-path";

type OrderStatus = {
  orderNumber: string;
  status: string;
  requestedTime: string;
  subtotalCents: number;
  createdAt: string;
};

const statusMessages: Record<string, string> = {
  received: "Your order is in the Kunduz queue and still needs restaurant confirmation.",
  accepted: "Kunduz accepted your order.",
  preparing: "The kitchen is preparing your order.",
  ready: "Your order is marked ready for pickup.",
  completed: "This order was completed. Thank you.",
  cancelled: "This order is marked cancelled. Call Kunduz if you need help.",
};

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function OrderStatusPage() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(() => searchParams.get("order") ?? "");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<OrderStatus | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checkOrder = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(
        orderApiUrl(`/api/orders?order=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`),
      );
      const data = await readJsonResponse<{ order?: OrderStatus; error?: string }>(
        response,
        "Order status is unavailable right now. Please call Kunduz at (925) 471-0033.",
      );
      if (!response.ok) throw new Error(data.error ?? "Order not found.");
      setResult(data.order ?? null);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="order-status-page">
      <Link href="/" className="order-status-back"><ArrowLeft size={18} /> Back to Kunduz</Link>
      <section className="order-status-card">
        <Image src={sitePath("/images/brand-lockup.png")} alt="Kunduz Kabab" width={1200} height={769} priority />
        <p className="section-label">Direct pickup order</p>
        <h1>Check your order</h1>
        <p>Use the order number and mobile number entered at checkout.</p>
        <form onSubmit={checkOrder}>
          <label>
            Order number
            <input value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toLocaleUpperCase())} placeholder="KK-260812-ABCD" required />
          </label>
          <label>
            Mobile number
            <input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" required />
          </label>
          <button type="submit" disabled={loading}>{loading ? "Checking…" : "Check order"} {!loading ? <ArrowRight size={18} /> : null}</button>
        </form>
        {error ? <p className="order-status-error" role="alert">{error}</p> : null}
        {result ? (
          <article className={`order-status-result status-${result.status}`} aria-live="polite">
            {result.status === "ready" || result.status === "completed" ? <CheckCircle size={31} /> : <Clock size={31} />}
            <div>
              <span>{result.orderNumber}</span>
              <h2>{result.status}</h2>
              <p>{statusMessages[result.status] ?? "Call Kunduz for the latest order status."}</p>
            </div>
            <strong>{money(result.subtotalCents)}</strong>
          </article>
        ) : null}
        <a className="order-status-call" href="tel:+19254710033"><Phone size={18} /> Call (925) 471-0033</a>
      </section>
    </main>
  );
}
