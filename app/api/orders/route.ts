import { and, desc, eq } from "drizzle-orm";
import { orderDishById } from "../../order-data";
import { getDb } from "../../../db";
import { orders } from "../../../db/schema";

type RequestedItem = {
  dishId?: string;
  quantity?: number;
  choices?: Record<string, string>;
};

class OrderValidationError extends Error {}

const GITHUB_PAGES_ORIGIN = "https://sohrabrasouli.github.io";

function withOrderCors(request: Request, response: Response) {
  const origin = request.headers.get("origin");
  if (origin !== GITHUB_PAGES_ORIGIN) return response;

  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", origin);
  headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  headers.set("access-control-allow-headers", "content-type");
  headers.append("vary", "origin");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function orderFailureResponse(error: unknown) {
  if (error instanceof OrderValidationError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  return Response.json(
    { error: "Direct ordering is unavailable right now. Please call Kunduz at (925) 471-0033." },
    { status: 503 },
  );
}

function newOrderNumber() {
  const date = new Date();
  const stamp = date.toISOString().slice(2, 10).replaceAll("-", "");
  const code = crypto.randomUUID().slice(0, 4).toLocaleUpperCase();
  return `KK-${stamp}-${code}`;
}

async function createOrder(request: Request) {
  try {
    const payload = (await request.json()) as {
      customerName?: unknown;
      customerPhone?: unknown;
      customerEmail?: unknown;
      requestedTime?: unknown;
      notes?: unknown;
      orderType?: unknown;
      paymentMethod?: unknown;
      items?: RequestedItem[];
    };

    const customerName = cleanText(payload.customerName, 80);
    const customerPhone = cleanText(payload.customerPhone, 30);
    const customerEmail = cleanText(payload.customerEmail, 120);
    const requestedTime = cleanText(payload.requestedTime, 40) || "asap";
    const notes = cleanText(payload.notes, 500);
    const phoneDigits = customerPhone.replace(/\D/g, "");

    if (!customerName) {
      return Response.json({ error: "Please enter the pickup name." }, { status: 400 });
    }
    if (phoneDigits.length < 10) {
      return Response.json({ error: "Please enter a complete mobile number." }, { status: 400 });
    }
    if (customerEmail && !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      return Response.json({ error: "Please check the email address." }, { status: 400 });
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return Response.json({ error: "Your order needs at least one dish." }, { status: 400 });
    }
    if (payload.items.length > 40) {
      return Response.json({ error: "Please call Kunduz for very large orders." }, { status: 400 });
    }

    const verifiedItems = payload.items.map((requested) => {
      const dish = requested.dishId ? orderDishById.get(requested.dishId) : undefined;
      const quantity = Number(requested.quantity);
      if (!dish || !dish.orderable || dish.priceCents === null) {
        throw new OrderValidationError("One of the selected dishes is not available for direct ordering.");
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new OrderValidationError(`Please check the quantity for ${dish.name}.`);
      }

      const submittedChoices = requested.choices ?? {};
      const verifiedChoices: Record<string, string> = {};
      for (const choice of dish.choices) {
        const submitted = cleanText(submittedChoices[choice.id], 80);
        if (choice.required && !submitted) {
          throw new OrderValidationError(`Please choose ${choice.label.toLocaleLowerCase()} for ${dish.name}.`);
        }
        if (submitted && !choice.options.includes(submitted)) {
          throw new OrderValidationError(`Please check the selected option for ${dish.name}.`);
        }
        if (submitted) verifiedChoices[choice.id] = submitted;
      }

      return {
        dishId: dish.id,
        name: dish.name,
        native: dish.native ?? null,
        quantity,
        unitPriceCents: dish.priceCents,
        choices: verifiedChoices,
        lineTotalCents: dish.priceCents * quantity,
      };
    });

    const subtotalCents = verifiedItems.reduce(
      (sum, item) => sum + item.lineTotalCents,
      0,
    );
    const id = crypto.randomUUID();
    const orderNumber = newOrderNumber();
    const db = getDb();

    await db.insert(orders).values({
      id,
      orderNumber,
      customerName,
      customerPhone: phoneDigits,
      customerEmail: customerEmail || null,
      requestedTime,
      notes,
      orderType: "pickup",
      paymentMethod: "pay_at_pickup",
      itemsJson: JSON.stringify(verifiedItems),
      subtotalCents,
      pricingMode: "supplied-direct-menu",
    });

    return Response.json(
      { orderNumber, status: "received", subtotalCents },
      { status: 201 },
    );
  } catch (error) {
    return orderFailureResponse(error);
  }
}

async function findOrder(request: Request) {
  try {
    const url = new URL(request.url);
    const orderNumber = cleanText(url.searchParams.get("order"), 30);
    const phone = cleanText(url.searchParams.get("phone"), 30);
    const phoneDigits = phone.replace(/\D/g, "");

    if (!orderNumber || phoneDigits.length < 4) {
      return Response.json(
        { error: "Order number and phone number are required." },
        { status: 400 },
      );
    }

    const db = getDb();
    const [order] = await db
      .select({
        orderNumber: orders.orderNumber,
        status: orders.status,
        requestedTime: orders.requestedTime,
        subtotalCents: orders.subtotalCents,
        customerPhone: orders.customerPhone,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(and(eq(orders.orderNumber, orderNumber), eq(orders.customerPhone, phoneDigits)))
      .orderBy(desc(orders.createdAt))
      .limit(1);

    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    return Response.json({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        requestedTime: order.requestedTime,
        subtotalCents: order.subtotalCents,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    return orderFailureResponse(error);
  }
}

export async function POST(request: Request) {
  return withOrderCors(request, await createOrder(request));
}

export async function GET(request: Request) {
  return withOrderCors(request, await findOrder(request));
}

export function OPTIONS(request: Request) {
  return withOrderCors(request, new Response(null, { status: 204 }));
}
