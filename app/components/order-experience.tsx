"use client";

import {
  ArrowLeft,
  ArrowRight,
  CaretDown,
  Check,
  Minus,
  Plus,
  Quotes,
  ShoppingBagOpen,
  Trash,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { orderDishById, type OrderDish } from "../order-data";
import { orderApiUrl } from "../order-api";
import { readJsonResponse } from "../response-json";
import { sitePath } from "../site-path";

type CartLine = {
  lineId: string;
  dishId: string;
  name: string;
  native?: string;
  unitPriceCents: number;
  quantity: number;
  choices: Record<string, string>;
};

type OrderResult = {
  orderNumber: string;
  status: string;
  subtotalCents: number;
};

type Props = {
  selectedDish: OrderDish | null;
  onCloseDish: () => void;
  openCartRequest: number;
  ownerReviewMode: boolean;
};

const CART_KEY = "kunduz-direct-order-v1";
const GOOGLE_REVIEW_URL =
  "https://www.google.com/maps/search/?api=1&query=Kunduz+Kabab+3399+Clayton+Rd+Concord+CA+94519";

function money(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

function choiceSummary(choices: Record<string, string>) {
  return Object.values(choices).join(" · ");
}

function restoreCanonicalCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((candidate) => {
    if (!candidate || typeof candidate !== "object") return [];
    const stored = candidate as Partial<CartLine>;
    const dish = typeof stored.dishId === "string" ? orderDishById.get(stored.dishId) : undefined;
    if (!dish?.orderable || dish.priceCents === null) return [];
    if (!Number.isInteger(stored.quantity) || (stored.quantity ?? 0) < 1 || (stored.quantity ?? 0) > 20) return [];

    const submittedChoices = stored.choices && typeof stored.choices === "object" ? stored.choices : {};
    const choices: Record<string, string> = {};
    for (const choice of dish.choices) {
      const selected = submittedChoices[choice.id];
      if (choice.required && (!selected || !choice.options.includes(selected))) return [];
      if (selected && choice.options.includes(selected)) choices[choice.id] = selected;
    }

    return [{
      lineId: `${dish.id}:${JSON.stringify(choices)}`,
      dishId: dish.id,
      name: dish.name,
      native: dish.native,
      unitPriceCents: dish.priceCents,
      quantity: stored.quantity as number,
      choices,
    }];
  });
}

function answerDishQuestion(dish: OrderDish, question: string) {
  const normalized = question.toLocaleLowerCase();

  if (/review|recommend|popular|guest|people/.test(normalized)) {
    return (
      dish.guestSignal ??
      "Kunduz does not have enough dish-specific public review evidence to make a recommendation here yet. We can still explain exactly what the supplied menu says."
    );
  }

  if (/should i choose|help me choose|what should i get/.test(normalized)) {
    if (dish.guestSignal) {
      return `Choose by the kind of meal you want, then use the linked guest evidence as a second check. For ${dish.name}, guests report: ${dish.guestSignal}`;
    }
    return `Kunduz can explain ${dish.name}, but there is not enough dish-specific public review evidence to call it a guest favorite yet.`;
  }

  if (/spicy|heat|hot/.test(normalized)) {
    return "The supplied menu does not give a reliable heat level for this dish. Please ask Kunduz before ordering if you need mild food or have a sensitivity to spice.";
  }

  if (/share|portion|enough|how many/.test(normalized)) {
    return dish.guestSignal
      ? `Public reviews often describe Kunduz portions as generous. For this dish, the checkable guest signal is: ${dish.guestSignal}`
      : "The supplied menu does not state a serving size for this dish. Please call Kunduz when planning for a group.";
  }

  if (/come|include|side|serve/.test(normalized)) {
    return (
      dish.sectionNote ??
      dish.description ??
      "The supplied menu does not list a complete set of sides for this dish. Please call Kunduz before ordering if that detail matters to you."
    );
  }

  if (/vegetarian|vegan|meat/.test(normalized)) {
    if (dish.tags?.includes("Vegetarian")) {
      return "Kunduz marks this dish vegetarian on the supplied menu. For vegan preparation or cross-contact questions, please call the restaurant before ordering.";
    }
    return "Kunduz does not mark this dish vegetarian on the supplied menu. For ingredient or cross-contact questions, please call us directly.";
  }

  if (/allerg|gluten|nut|dairy|ingredient/.test(normalized)) {
    return "Kunduz can repeat the supplied description here, but we cannot safely promise allergen or cross-contact details online. Please call (925) 471-0033 before ordering.";
  }

  if (/wait|time|ready|fast/.test(normalized)) {
    return "Kunduz food is prepared to order, and public reviews say timing can vary during busy periods. Your requested pickup time still needs restaurant confirmation.";
  }

  if (/price|cost|how much/.test(normalized)) {
    return dish.orderable
      ? `The Kunduz direct-order menu price is ${dish.price}. Availability, tax and the final total are confirmed by the restaurant.`
      : "This dish needs restaurant price confirmation, so it is not available for one-tap ordering yet.";
  }

  return dish.description ?? dish.restaurantIntro;
}

export function OrderExperience({
  selectedDish,
  onCloseDish,
  openCartRequest,
  ownerReviewMode,
}: Props) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [question, setQuestion] = useState("");
  const [dishAnswer, setDishAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const activeDialogRef = useRef<HTMLElement>(null);
  const handledOpenCartRequestRef = useRef(0);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(CART_KEY);
        if (stored) setCart(restoreCanonicalCart(JSON.parse(stored)));
      } catch {
        window.localStorage.removeItem(CART_KEY);
      } finally {
        setCartHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, cartHydrated]);

  useEffect(() => {
    if (!selectedDish) return;
    const defaults = Object.fromEntries(
      selectedDish.choices
        .filter((choice) => choice.options.length === 1)
        .map((choice) => [choice.id, choice.options[0]]),
    );
    const reset = window.setTimeout(() => {
      setChoices(defaults);
      setQuantity(1);
      setQuestion("");
      setDishAnswer(selectedDish.restaurantIntro);
    }, 0);
    return () => window.clearTimeout(reset);
  }, [selectedDish]);

  useEffect(() => {
    if (
      openCartRequest <= 0 ||
      openCartRequest === handledOpenCartRequestRef.current
    ) return;
    handledOpenCartRequestRef.current = openCartRequest;
    const open = window.setTimeout(() => {
      onCloseDish();
      setCheckoutOpen(false);
      if (cart.length === 0) {
        setCartOpen(false);
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      setCartOpen(true);
    }, 0);
    return () => window.clearTimeout(open);
  }, [cart.length, openCartRequest, onCloseDish]);

  const dialogState = selectedDish
    ? "dish"
    : cartOpen
      ? "cart"
      : checkoutOpen
        ? "checkout"
        : orderResult
          ? "success"
          : null;
  const dialogOpen = dialogState !== null;

  useEffect(() => {
    if (!dialogOpen) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (orderResult) return;
        onCloseDish();
        setCartOpen(false);
        setCheckoutOpen(false);
        return;
      }

      if (event.key !== "Tab" || !activeDialogRef.current) return;
      const focusable = Array.from(
        activeDialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => {
      const firstFocusable = activeDialogRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      firstFocusable?.focus();
    }, 20);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [dialogOpen, dialogState, onCloseDish, orderResult]);

  const subtotalCents = useMemo(
    () =>
      cart.reduce(
        (sum, line) => sum + line.unitPriceCents * line.quantity,
        0,
      ),
    [cart],
  );

  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const requiredChoicesComplete = selectedDish
    ? selectedDish.choices
        .filter((choice) => choice.required)
        .every((choice) => choices[choice.id])
    : false;

  const addSelectedDish = () => {
    if (!selectedDish?.orderable || selectedDish.priceCents === null) return;
    if (!requiredChoicesComplete) return;

    const key = `${selectedDish.id}:${JSON.stringify(choices)}`;
    setCart((current) => {
      const existing = current.find((line) => line.lineId === key);
      if (existing) {
        return current.map((line) =>
          line.lineId === key
            ? { ...line, quantity: line.quantity + quantity }
            : line,
        );
      }
      return [
        ...current,
        {
          lineId: key,
          dishId: selectedDish.id,
          name: selectedDish.name,
          native: selectedDish.native,
          unitPriceCents: selectedDish.priceCents,
          quantity,
          choices,
        },
      ];
    });
    onCloseDish();
    setCartOpen(true);
  };

  const changeLineQuantity = (lineId: string, delta: number) => {
    setCart((current) =>
      current
        .map((line) =>
          line.lineId === lineId
            ? { ...line, quantity: Math.max(0, line.quantity + delta) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  const askDish = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedDish || !question.trim()) return;
    setDishAnswer(answerDishQuestion(selectedDish, question));
    setQuestion("");
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch(orderApiUrl("/api/orders"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerName: form.get("customerName"),
          customerPhone: form.get("customerPhone"),
          customerEmail: form.get("customerEmail"),
          requestedTime: form.get("requestedTime"),
          notes: form.get("notes"),
          orderType: "pickup",
          paymentMethod: "pay_at_pickup",
          items: cart.map((line) => ({
            dishId: line.dishId,
            quantity: line.quantity,
            choices: line.choices,
          })),
        }),
      });
      const result = await readJsonResponse<OrderResult & { error?: string }>(
        response,
        "Direct ordering is unavailable right now. Please call Kunduz at (925) 471-0033.",
      );
      if (!response.ok) throw new Error(result.error ?? "The order could not be saved.");
      setOrderResult(result);
      setCheckoutOpen(false);
      setCart([]);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "The order could not be saved. Please call Kunduz.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {cartHydrated && itemCount > 0 && !dialogOpen ? (
        <button
          type="button"
          className="floating-cart"
          onClick={() => setCartOpen(true)}
          aria-label={`Open your order with ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        >
          <ShoppingBagOpen size={21} weight="bold" />
          <span>{itemCount}</span>
          <strong>Your order</strong>
          <small>{money(subtotalCents)}</small>
        </button>
      ) : null}

      {selectedDish ? (
        <div className="order-overlay" role="presentation">
          <section
            ref={activeDialogRef}
            className={`dish-dialog ${selectedDish.image ? "" : "dish-dialog-no-photo"}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dish-dialog-title"
          >
            {selectedDish.image ? (
              <div className="dish-dialog-photo">
                <Image
                  src={sitePath(selectedDish.image)}
                  alt={selectedDish.imageAlt ?? ""}
                  fill
                  sizes="(max-width: 760px) 100vw, 760px"
                  style={{ objectPosition: selectedDish.imagePosition }}
                />
                <div>Photographed at Kunduz Kabab</div>
              </div>
            ) : null}

            <button
              ref={closeButtonRef}
              type="button"
              className="dialog-close"
              aria-label="Close Kunduz ordering guide"
              onClick={onCloseDish}
            >
              <X size={22} />
            </button>

            <div className="dish-dialog-content">
              <header className="dish-dialog-heading">
                <div>
                  <p className="section-label">You selected</p>
                  <h2 id="dish-dialog-title">{selectedDish.name}</h2>
                  {selectedDish.native ? (
                    <p lang="fa" dir="rtl" className="dish-native">
                      {selectedDish.native}
                    </p>
                  ) : null}
                </div>
                <div className="dish-price">
                  <strong>{selectedDish.price}</strong>
                  <span>{selectedDish.orderable ? "direct-order price" : "call to confirm"}</span>
                </div>
              </header>

              <p className="dish-order-description">
                {selectedDish.description ?? selectedDish.restaurantIntro}
              </p>

              {selectedDish.recommendation ? (
                <p className="dish-order-recommendation">{selectedDish.recommendation}</p>
              ) : null}

              {ownerReviewMode && selectedDish.ownerReviewNote ? (
                <aside className="owner-inline-note" aria-label="Owner confirmation needed">
                  <strong>Owner confirmation needed</strong>
                  <p>{selectedDish.ownerReviewNote}</p>
                </aside>
              ) : null}

              {selectedDish.choices.map((choice) => (
                <fieldset className="dish-choice" key={choice.id}>
                  <legend>{choice.label}{choice.required ? " · required" : ""}</legend>
                  <div>
                    {choice.options.map((option) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name={choice.id}
                          value={option}
                          checked={choices[choice.id] === option}
                          onChange={() =>
                            setChoices((current) => ({ ...current, [choice.id]: option }))
                          }
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              <details className="dish-help">
                <summary>
                  <span>
                    <strong>Need help choosing?</strong>
                    <small>Ask Kunduz or check what guests mention</small>
                  </span>
                  <CaretDown size={20} weight="bold" />
                </summary>
                <div className="dish-help-content">
                  <div className="dish-conversation" aria-live="polite">
                    <Quotes size={25} weight="fill" />
                    <div>
                      <strong>Kunduz Kabab</strong>
                      <p>{dishAnswer}</p>
                    </div>
                  </div>

                  <div className="question-prompts" aria-label={`Ask Kunduz about ${selectedDish.name}`}>
                    <button type="button" onClick={() => setDishAnswer(selectedDish.description ?? selectedDish.restaurantIntro)}>
                      Tell me about it
                    </button>
                    <button type="button" onClick={() => setDishAnswer(answerDishQuestion(selectedDish, "What comes with it?"))}>
                      What comes with it?
                    </button>
                    <button type="button" onClick={() => setDishAnswer(answerDishQuestion(selectedDish, "Why do guests recommend it?"))}>
                      Why recommend it?
                    </button>
                  </div>

                  <form className="ask-dish" onSubmit={askDish}>
                    <label htmlFor="dish-question">Ask Kunduz about this dish</label>
                    <div>
                      <input
                        id="dish-question"
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        placeholder={`Ask Kunduz about ${selectedDish.name}`}
                      />
                      <button type="submit" aria-label="Ask Kunduz Kabab">
                        <ArrowRight size={19} />
                      </button>
                    </div>
                  </form>

                  {selectedDish.guestSignal ? (
                    <section className="guest-evidence" aria-labelledby="guest-evidence-title">
                      <div>
                        <p className="section-label">What guests mention</p>
                        <h3 id="guest-evidence-title">Review evidence</h3>
                      </div>
                      <p>{selectedDish.guestSignal}</p>
                      <div className="evidence-links">
                        {selectedDish.evidence.map((source) => (
                          <a key={source.platform} href={source.url} target="_blank" rel="noreferrer">
                            <span>{source.platform}</span>
                            <strong>{source.label}</strong>
                            <small>{source.observed}</small>
                            <ArrowRight size={17} />
                          </a>
                        ))}
                      </div>
                    </section>
                  ) : (
                    <p className="evidence-empty">
                      Kunduz does not publish a dish-specific review claim here yet.
                    </p>
                  )}
                </div>
              </details>

              <p className="preview-price-note">
                Kunduz confirms availability, pickup timing and the final total after the order is sent.
              </p>
            </div>

            <div className="dish-order-dock">
              <div className="dish-order-dock-copy" aria-live="polite">
                <strong>{selectedDish.orderable ? "Add to your cart" : "Order by phone"}</strong>
                <small>
                  {selectedDish.orderable && !requiredChoicesComplete
                    ? `Choose ${selectedDish.choices.filter((choice) => choice.required).map((choice) => choice.label.replace(/^choose\s+/i, "").toLocaleLowerCase()).join(" and ")} above`
                    : selectedDish.orderable
                      ? `${quantity} × ${selectedDish.name}`
                      : "Kunduz will confirm the price"}
                </small>
              </div>
              <div className={`dish-order-row ${selectedDish.orderable ? "" : "dish-order-row-call"}`}>
                {selectedDish.orderable ? (
                  <>
                    <div className="quantity-control" aria-label="Quantity">
                      <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity">
                        <Minus size={17} />
                      </button>
                      <strong>{quantity}</strong>
                      <button type="button" onClick={() => setQuantity((current) => current + 1)} aria-label="Increase quantity">
                        <Plus size={17} />
                      </button>
                    </div>
                    <button
                      className="add-order-button"
                      type="button"
                      onClick={addSelectedDish}
                      disabled={!requiredChoicesComplete}
                    >
                      {requiredChoicesComplete
                        ? `Add to cart · ${money((selectedDish.priceCents ?? 0) * quantity)}`
                        : "Choose an option above"}
                    </button>
                  </>
                ) : (
                  <a className="add-order-button" href="tel:+19254710033">
                    Call to order this dish
                  </a>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {cartOpen ? (
        <div className="order-overlay" role="presentation">
          <section ref={activeDialogRef} className="cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <button
              ref={closeButtonRef}
              type="button"
              className="dialog-close"
              aria-label="Close your order"
              onClick={() => setCartOpen(false)}
            >
              <X size={22} />
            </button>
            <header>
              <p className="section-label">Direct from Kunduz</p>
              <h2 id="cart-title">Your order</h2>
              <p>Pickup at 3399 Clayton Rd · Pay at pickup</p>
            </header>

            {cart.length ? (
              <>
                <div className="cart-lines">
                  {cart.map((line) => (
                    <article key={line.lineId}>
                      <div>
                        <h3>{line.name}</h3>
                        {line.native ? <span lang="fa" dir="rtl">{line.native}</span> : null}
                        {choiceSummary(line.choices) ? <p>{choiceSummary(line.choices)}</p> : null}
                      </div>
                      <div className="cart-line-actions">
                        <div className="quantity-control">
                          <button type="button" onClick={() => changeLineQuantity(line.lineId, -1)} aria-label={`Remove one ${line.name}`}>
                            {line.quantity === 1 ? <Trash size={16} /> : <Minus size={16} />}
                          </button>
                          <strong>{line.quantity}</strong>
                          <button type="button" onClick={() => changeLineQuantity(line.lineId, 1)} aria-label={`Add one ${line.name}`}>
                            <Plus size={16} />
                          </button>
                        </div>
                        <strong>{money(line.unitPriceCents * line.quantity)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="cart-total">
                  <span>Estimated subtotal</span>
                  <strong>{money(subtotalCents)}</strong>
                  <small>Tax and final total are confirmed by the restaurant.</small>
                </div>
                <div className="cart-dialog-actions">
                  <button type="button" className="text-button" onClick={() => setCartOpen(false)}>
                    Keep browsing
                  </button>
                  <button
                    type="button"
                    className="checkout-button"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                  >
                    Checkout here <ArrowRight size={19} />
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <ShoppingBagOpen size={42} />
                <h3>Your order is waiting for a dish.</h3>
                <p>Choose a dish, select any required options, and add it to your cart.</p>
                <button type="button" onClick={() => setCartOpen(false)}>Browse the menu</button>
              </div>
            )}
          </section>
        </div>
      ) : null}

      {checkoutOpen ? (
        <div className="order-overlay" role="presentation">
          <section ref={activeDialogRef} className="checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
            <button
              ref={closeButtonRef}
              type="button"
              className="dialog-close"
              aria-label="Close checkout"
              onClick={() => setCheckoutOpen(false)}
            >
              <X size={22} />
            </button>
            <button
              type="button"
              className="checkout-back"
              onClick={() => {
                setCheckoutOpen(false);
                setCartOpen(true);
              }}
            >
              <ArrowLeft size={18} /> Review order
            </button>
            <header>
              <p className="section-label">Kunduz pickup</p>
              <h2 id="checkout-title">Pickup details</h2>
              <p>This order goes directly to Kunduz. Payment is collected at pickup.</p>
            </header>

            <div className="checkout-preview-notice">
              <strong>Pickup confirmation</strong>
              <p>Kunduz confirms availability, pickup timing and the final total. Payment is collected at the restaurant.</p>
            </div>

            {ownerReviewMode ? (
              <div className="owner-inline-note owner-inline-note-checkout">
                <strong>Payment connection pending</strong>
                <p>Cash at pickup is ready for review. Card, Apple Pay and Google Pay switch on only after Amon authorizes the restaurant’s Clover account and confirms tax, refunds and kitchen routing.</p>
              </div>
            ) : null}

            <form onSubmit={submitOrder} className="checkout-form">
              <label>
                Your name
                <input name="customerName" autoComplete="name" required />
              </label>
              <label>
                Mobile number
                <input name="customerPhone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="(925) 555-0123" />
              </label>
              <label>
                Email <span>optional</span>
                <input name="customerEmail" type="email" autoComplete="email" />
              </label>
              <label>
                Requested pickup
                <select name="requestedTime" defaultValue="asap">
                  <option value="asap">As soon as available — Kunduz confirms</option>
                  <option value="about-30">About 30 minutes — request only</option>
                  <option value="about-45">About 45 minutes — request only</option>
                  <option value="about-60">About 60 minutes — request only</option>
                </select>
              </label>
              <label className="checkout-notes">
                Kitchen note <span>optional</span>
                <textarea name="notes" rows={3} placeholder="Only requests the restaurant can safely confirm" />
              </label>
              <label className="checkout-consent">
                <input type="checkbox" required />
                <span>I understand this is pay at pickup and Kunduz must confirm availability, timing and the final total.</span>
              </label>
              {submitError ? <p className="checkout-error" role="alert">{submitError}</p> : null}
              <div className="checkout-submit-row">
                <div>
                  <span>Estimated subtotal</span>
                  <strong>{money(subtotalCents)}</strong>
                </div>
                <button className="checkout-button" type="submit" disabled={submitting}>
                  {submitting ? "Saving order…" : "Place direct order"}
                  {!submitting ? <ArrowRight size={19} /> : null}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {orderResult ? (
        <div className="order-overlay" role="presentation">
          <section ref={activeDialogRef} className="order-success" role="dialog" aria-modal="true" aria-labelledby="order-success-title">
            <div className="success-mark"><Check size={34} weight="bold" /></div>
            <p className="section-label">Order sent</p>
            <h2 id="order-success-title">
              Thank you. Your number is <span className="order-number">{orderResult.orderNumber}</span>
            </h2>
            <p>
              Your pickup request is in Kunduz’s order queue. Keep this number and check its status before traveling to the restaurant.
            </p>
            <div className="success-summary">
              <span>Pickup · Pay at pickup</span>
              <strong>{money(orderResult.subtotalCents)}</strong>
            </div>
            <div className="success-actions">
              <a href={`/order?order=${encodeURIComponent(orderResult.orderNumber)}`} className="checkout-button">
                Check order status <ArrowRight size={18} />
              </a>
              <a href="tel:+19254710033" className="status-link">Call Kunduz</a>
            </div>
            <div className="after-meal-review">
              <p>After your meal, help the next guest choose with confidence.</p>
              <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer">
                See reviews or review Kunduz <ArrowRight size={18} />
              </a>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => setOrderResult(null)}
            >
              Return to Kunduz
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
