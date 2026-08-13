# WhatsApp AI Assistant

A TypeScript/Express server that connects WhatsApp (via Twilio) to GPT-4o-mini, with conversation history, image generation, and an easy deploy to Railway.

## Features

- Chat with GPT-4o-mini through WhatsApp
- Persistent conversation history per phone number (SQLite)
- DALL-E 3 image generation with `!image`
- Clear history with `!clear`
- Twilio signature validation for security
- Production-ready TypeScript with full type safety

## Commands

| Command | Example | Description |
|---------|---------|-------------|
| `!help` | `!help` | Show available commands |
| `!clear` | `!clear` | Clear your conversation history |
| `!image <prompt>` | `!image a futuristic city at night` | Generate an image with DALL-E 3 |
| _(anything else)_ | `What is quantum computing?` | Chat with GPT-4o-mini |

---

## Setup

### 1. Twilio WhatsApp Sandbox

1. Sign up at [twilio.com](https://www.twilio.com)
2. Go to **Messaging → Try it out → Send a WhatsApp message**
3. Follow the sandbox join instructions (send a code to the Twilio WhatsApp number)
4. Note your **Account SID**, **Auth Token**, and the sandbox number (e.g. `whatsapp:+14155238886`)

### 2. Install & Configure

```bash
cd 09-whatsapp-ai-assistant
npm install

cp .env.example .env
# Fill in your Twilio and OpenAI credentials
```

### 3. Run locally

```bash
npm run dev
```

### 4. Expose with ngrok (for local testing)

```bash
# Install ngrok: https://ngrok.com
ngrok http 3000
```

You'll get a URL like `https://abc123.ngrok.io`.

### 5. Set the Webhook URL in Twilio

1. Twilio Console → Messaging → Try it out → WhatsApp → Sandbox settings
2. Set **"When a message comes in"** to:
   ```
   https://abc123.ngrok.io/webhook
   ```
   (HTTP POST)
3. Save

Now send a WhatsApp message to the sandbox number — the bot will reply!

---

## Deploy to Railway

1. Push this folder to GitHub
2. New Project on [railway.app](https://railway.app) → Deploy from GitHub
3. Add environment variables:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_WHATSAPP_NUMBER`
   - `OPENAI_API_KEY`
   - `PORT=3000`
   - `SYSTEM_PROMPT` (optional custom persona)
4. Railway gives you a public URL — set that as your Twilio webhook

---

## Customization

### Change the AI persona

Set `SYSTEM_PROMPT` in your `.env`:

```
SYSTEM_PROMPT=You are a friendly customer support agent for Acme Corp. Only answer questions about our products.
```

### Add custom commands

Edit `src/assistant.ts` and add conditions before the regular chat block:

```typescript
if (trimmed.toLowerCase() === "!weather") {
  return "☀️ Today is sunny and 25°C!";
}
```

### Adjust conversation memory

Change the `limit` parameter in `getHistory(phone, 20)` — lower = less memory, lower token usage.

---

## Project Structure

```
09-whatsapp-ai-assistant/
├── src/
│   ├── index.ts        # Express server + Twilio webhook
│   ├── assistant.ts    # OpenAI chat + commands
│   ├── database.ts     # SQLite conversation history
│   └── twilio.ts       # Twilio client + TwiML helpers
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

---

## License

MIT
