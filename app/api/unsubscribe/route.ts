// One-click unsubscribe (RFC 8058): mail clients POST here from the List-Unsubscribe header.
import { getSql } from "@/db";
import { deleteSubscription } from "@/subscribe/store";

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (token) await deleteSubscription(getSql(), token);
  return new Response(null, { status: 200 });
}
