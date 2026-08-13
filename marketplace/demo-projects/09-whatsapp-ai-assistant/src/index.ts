import "dotenv/config";
import express, { Request, Response } from "express";
import { initDb } from "./database";
import { buildTwimlResponse, validateTwilioSignature } from "./twilio";
import { processMessage } from "./assistant";

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

// Parse URL-encoded form bodies (Twilio sends these)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// Twilio WhatsApp webhook
// ---------------------------------------------------------------------------
app.post("/webhook", async (req: Request, res: Response) => {
  // Validate Twilio signature (skip in development if TWILIO_AUTH_TOKEN is placeholder)
  const authToken = process.env.TWILIO_AUTH_TOKEN || "";
  if (authToken && authToken !== "your_auth_token_here") {
    const signature = req.headers["x-twilio-signature"] as string || "";
    const url = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
    const params = req.body as Record<string, string>;

    if (!validateTwilioSignature(signature, url, params)) {
      console.warn("[webhook] Invalid Twilio signature — request rejected.");
      res.status(403).send("Forbidden");
      return;
    }
  }

  const from: string = req.body.From || "";
  const body: string = req.body.Body || "";

  if (!from || !body) {
    res.status(400).send("Missing From or Body");
    return;
  }

  console.log(`[webhook] Message from ${from}: ${body.slice(0, 80)}`);

  try {
    const reply = await processMessage(from, body);
    const twiml = buildTwimlResponse(reply);
    res.set("Content-Type", "text/xml");
    res.send(twiml);
  } catch (err: unknown) {
    console.error("[webhook] Error processing message:", err);
    const errorTwiml = buildTwimlResponse(
      "❌ Sorry, something went wrong. Please try again in a moment."
    );
    res.set("Content-Type", "text/xml");
    res.send(errorTwiml);
  }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
initDb();
console.log("[db] SQLite database initialised.");

app.listen(PORT, () => {
  console.log(`[server] WhatsApp AI Assistant running on http://localhost:${PORT}`);
  console.log(`[server] Webhook URL: http://localhost:${PORT}/webhook`);
});
