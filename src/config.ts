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
  /** Named in the privacy policy and terms. Placeholders outside production so the pages can be previewed. */
  legal: () => {
    const get = (name: string) => (process.env.NODE_ENV === "production" ? need(name) : process.env[name] || `[${name}]`);
    return { operator: get("OPERATOR_NAME"), contact: get("CONTACT_EMAIL"), law: get("GOVERNING_LAW") };
  },
};
