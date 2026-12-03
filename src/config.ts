// Server settings from environment variables (see .env.example). Read on use, so pages that don't need
// them still build without them.
function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

export const config = {
  siteUrl: () => need("SITE_URL").replace(/\/$/, ""),
  resendApiKey: () => need("RESEND_API_KEY"),
  emailFrom: () => need("EMAIL_FROM"),
  postalAddress: () => need("POSTAL_ADDRESS"),
  cronSecret: () => need("CRON_SECRET"),
};
