import { OpenAI } from "openai";
import { getServiceClient } from "@/lib/supabase";
import { NextRequest } from "next/server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  const { messages, sessionId, model = "gpt-4o-mini" } = await req.json();

  const supabase = getServiceClient();

  // Save user message
  const userMsg = messages[messages.length - 1];
  await supabase.from("chat_messages").insert({
    session_id: sessionId,
    role: userMsg.role,
    content: userMsg.content,
  });

  const stream = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: "You are a helpful AI assistant. Be concise and friendly." },
      ...messages,
    ],
    stream: true,
  });

  const encoder = new TextEncoder();
  let fullContent = "";

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        fullContent += text;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
      }
      // Save assistant message
      await supabase.from("chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: fullContent,
      });
      // Update session
      await supabase
        .from("chat_sessions")
        .update({
          updated_at: new Date().toISOString(),
          message_count: messages.length + 1,
        })
        .eq("id", sessionId);

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
