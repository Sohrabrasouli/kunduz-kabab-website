import { getCloverReadiness } from "../../../../lib/clover";

export async function GET() {
  const readiness = getCloverReadiness();
  return Response.json(readiness, {
    headers: { "cache-control": "no-store" },
  });
}
