import { requireCloverCheckoutReadiness } from "../../../../lib/clover";

/**
 * The endpoint is intentionally locked. It becomes the server-side handoff to
 * Clover Atomic Orders after Amon authorizes the merchant account and every
 * website dish has an exact Clover inventory ID. No payment credential or
 * partially mapped order is ever accepted here.
 */
export async function POST() {
  try {
    requireCloverCheckoutReadiness();
    return Response.json(
      { error: "Clover is connected, but the final Atomic Orders activation has not been approved." },
      { status: 503 },
    );
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Clover checkout is not configured." },
      { status: 503 },
    );
  }
}
