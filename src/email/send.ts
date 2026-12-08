// Sending through Resend. Callers get a plain function so tests can pass a fake.
import { Resend } from "resend";

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}
export type SendEmail = (m: OutgoingEmail) => Promise<void>;

export function resendSender(apiKey: string, from: string): SendEmail {
  const resend = new Resend(apiKey);
  return async (m) => {
    const { error } = await resend.emails.send({ from, ...m });
    if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  };
}
