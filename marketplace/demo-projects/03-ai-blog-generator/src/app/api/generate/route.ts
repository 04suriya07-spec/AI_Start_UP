import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { topic, audience, tone, wordCount, keywords } = await req.json();

  if (!topic) {
    return new Response(JSON.stringify({ error: "Topic is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const keywordList = Array.isArray(keywords)
    ? keywords.join(", ")
    : keywords || topic;

  const systemPrompt = `You are an expert SEO content writer and digital marketing specialist. Write a fully structured, publication-ready blog post.

Structure your response EXACTLY as follows:
[META]: <a compelling meta description of 150-160 characters that includes the main keyword>

[CONTENT]:
# <Compelling H1 title that includes the main keyword>

<Introduction: 2-3 sentences that hook the reader and preview what they'll learn>

## <Section 1 heading>
<2-3 well-developed paragraphs>

## <Section 2 heading>
<2-3 well-developed paragraphs>

## <Section 3 heading>
<2-3 well-developed paragraphs>

## <Section 4 heading>
<2-3 well-developed paragraphs>

## <Section 5 heading>
<2-3 well-developed paragraphs>

## Conclusion
<Strong closing paragraph with a clear call-to-action>

Writing requirements:
- Target audience: ${audience || "general readers"}
- Tone: ${tone || "professional"}
- Approximate word count: ${wordCount || 1000} words
- Naturally weave in these SEO keywords (don't force them): ${keywordList}
- Use active voice, varied sentence lengths, and concrete examples
- Every H2 section should provide genuine value and actionable insights`;

  const stream = await anthropic.messages.stream({
    model: "claude-opus-4-5",
    max_tokens: 4096,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `Write a blog post about: ${topic}`,
      },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ text: event.delta.text })}\n\n`
            )
          );
        }
      }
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
