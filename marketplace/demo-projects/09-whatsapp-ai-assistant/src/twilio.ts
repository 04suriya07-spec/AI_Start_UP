import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER!;

let twilioClient: twilio.Twilio;

function getClient(): twilio.Twilio {
  if (!twilioClient) {
    twilioClient = twilio(accountSid, authToken);
  }
  return twilioClient;
}

/**
 * Send a WhatsApp message asynchronously via Twilio's REST API.
 * Use this for proactive / out-of-session messages.
 */
export async function sendWhatsAppMessage(to: string, body: string): Promise<void> {
  await getClient().messages.create({
    from: fromNumber,
    to,
    body,
  });
}

/**
 * Build a TwiML <Response> XML string for synchronous webhook replies.
 * Twilio expects this as the HTTP response body.
 */
export function buildTwimlResponse(message: string): string {
  // Escape XML special characters
  const escaped = message
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escaped}</Message>
</Response>`;
}

/**
 * Validate an incoming Twilio webhook request signature.
 */
export function validateTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, string>
): boolean {
  return twilio.validateRequest(authToken, signature, url, params);
}
