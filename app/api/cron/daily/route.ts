// Called hourly by .github/workflows/daily-email.yml with the CRON_SECRET bearer token.
import { config } from "@/config";
import { getSql } from "@/db";
import { resendSender } from "@/email/send";
import { runDaily } from "@/subscribe/daily";

export const maxDuration = 300;

export async function POST(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${config.cronSecret()}`) {
    return new Response("unauthorized", { status: 401 });
  }
  const result = await runDaily({
    sql: getSql(),
    send: resendSender(config.resendApiKey(), config.emailFrom()),
    now: new Date(),
    siteUrl: config.siteUrl(),
    postalAddress: config.postalAddress(),
  });
  return Response.json(result);
}
