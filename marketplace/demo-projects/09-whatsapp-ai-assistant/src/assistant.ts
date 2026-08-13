import OpenAI from "openai";
import { saveMessage, getHistory, clearHistory } from "./database";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const SYSTEM_PROMPT =
  process.env.SYSTEM_PROMPT ||
  "You are a helpful WhatsApp assistant. Keep responses concise and use emojis naturally.";

const HELP_TEXT = `*Available Commands* 🤖

• !help — Show this message
• !clear — Clear conversation history
• !image <prompt> — Generate an image with DALL-E 3

_Just send any message to chat with the AI assistant!_`;

export async function processMessage(phone: string, message: string): Promise<string> {
  const trimmed = message.trim();

  // ── !clear ──────────────────────────────────────────────────────────────
  if (trimmed.toLowerCase() === "!clear") {
    clearHistory(phone);
    return "✅ Conversation history cleared! Starting fresh.";
  }

  // ── !help ────────────────────────────────────────────────────────────────
  if (trimmed.toLowerCase() === "!help") {
    return HELP_TEXT;
  }

  // ── !image <prompt> ──────────────────────────────────────────────────────
  if (trimmed.toLowerCase().startsWith("!image ")) {
    const prompt = trimmed.slice(7).trim();
    if (!prompt) {
      return "❌ Please provide a description after !image.\nExample: *!image a sunset over the ocean*";
    }
    try {
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt,
        n: 1,
        size: "1024x1024",
        quality: "standard",
      });
      const url = response.data[0]?.url;
      if (!url) throw new Error("No URL in response");
      return `🎨 Here's your image!\n\n${url}\n\n_Prompt: "${prompt}"_`;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      console.error("[image generation]", msg);
      return `❌ Image generation failed: ${msg}`;
    }
  }

  // ── Regular chat ─────────────────────────────────────────────────────────
  saveMessage(phone, "user", trimmed);

  const history = getHistory(phone, 20);

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content?.trim() ?? "Sorry, I couldn't generate a response.";
    saveMessage(phone, "assistant", reply);
    return reply;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[chat completion]", msg);
    return `❌ AI error: ${msg}. Please try again.`;
  }
}
