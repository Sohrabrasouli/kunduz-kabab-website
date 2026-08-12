import { env } from "cloudflare:workers";
import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { orders } from "../../../../db/schema";

const allowedStatuses = ["received", "accepted", "preparing", "ready", "completed", "cancelled"];

function authorized(request: Request) {
  const configuredPin = env.KUNDUZ_KITCHEN_PIN as string | undefined;
  if (!configuredPin) {
    return { ok: false, status: 503, error: "Kitchen access is not configured." };
  }
  const submittedPin = request.headers.get("x-kunduz-kitchen-pin") ?? "";
  if (submittedPin !== configuredPin) {
    return { ok: false, status: 401, error: "That kitchen PIN is not correct." };
  }
  return { ok: true, status: 200, error: "" };
}

function routeError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected kitchen error";
  return message.includes("no such table")
    ? "The direct-order database is not initialized yet."
    : message;
}

export async function GET(request: Request) {
  const access = authorized(request);
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  try {
    const db = getDb();
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(60);
    return Response.json({
      orders: rows.map((order) => ({
        ...order,
        items: JSON.parse(order.itemsJson) as unknown,
        itemsJson: undefined,
      })),
    });
  } catch (error) {
    return Response.json({ error: routeError(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const access = authorized(request);
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  try {
    const payload = (await request.json()) as { orderNumber?: string; status?: string };
    const orderNumber = payload.orderNumber?.trim() ?? "";
    const status = payload.status?.trim() ?? "";
    if (!orderNumber || !allowedStatuses.includes(status)) {
      return Response.json({ error: "Order number and a valid status are required." }, { status: 400 });
    }

    const db = getDb();
    const [updated] = await db
      .update(orders)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(orders.orderNumber, orderNumber))
      .returning({ orderNumber: orders.orderNumber, status: orders.status });

    if (!updated) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }
    return Response.json({ order: updated });
  } catch (error) {
    return Response.json({ error: routeError(error) }, { status: 500 });
  }
}
