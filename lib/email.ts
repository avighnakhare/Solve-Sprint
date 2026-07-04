import { Resend } from "resend";

type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  links?: Record<string, string>;
};

export type SendEmailResult = {
  sent: boolean;
  devLogged: boolean;
  error?: string;
};

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "SolveSprint <noreply@example.com>";

  if (!apiKey) {
    console.log("\n[SolveSprint local email fallback]");
    console.log(`To: ${input.to}`);
    console.log(`Subject: ${input.subject}`);
    console.log(input.text);
    if (input.links) {
      for (const [label, url] of Object.entries(input.links)) {
        console.log(`${label}: ${url}`);
      }
    }
    console.log("[End SolveSprint local email fallback]\n");
    return { sent: false, devLogged: true };
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html
    });
    return { sent: true, devLogged: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Email could not be sent.";
    console.error("[SolveSprint email error]", message);
    return { sent: false, devLogged: false, error: message };
  }
}
