import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { GenerateCaptionInput, Platform, PlatformContent } from "@/lib/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const PLATFORM_PROMPTS: Record<Platform, (input: GenerateCaptionInput) => string> = {
  twitter: (input) => `
Write a Twitter/X post about: "${input.topic}"
Tone: ${input.tone}
Constraints:
- Maximum 280 characters (STRICT - count carefully)
- Punchy, attention-grabbing opening
- ${input.includeHashtags ? "Include 2-3 relevant hashtags" : "No hashtags"}
- ${input.includeEmojis ? "Use 1-2 relevant emojis" : "No emojis"}
- End with a hook or call to action
Return ONLY the post text, nothing else.`,

  instagram: `
Write an Instagram caption about: "${input.topic}"
Tone: ${input.tone}
Constraints:
- 150-300 characters for the main caption
- Engaging, visually descriptive language
- ${input.includeHashtags ? "Add 5-10 relevant hashtags on a new line at the end" : "No hashtags"}
- ${input.includeEmojis ? "Use emojis to enhance readability" : "No emojis"}
- Include line breaks for readability
- End with a question to drive comments
Return ONLY the caption text, nothing else.`,

  linkedin: `
Write a LinkedIn post about: "${input.topic}"
Tone: ${input.tone}
Constraints:
- 150-300 words
- Professional, thought-leadership style
- No hashtags
- Start with a strong hook (question or bold statement)
- Use short paragraphs and line breaks
- ${input.includeEmojis ? "Use 1-2 subtle emojis maximum" : "No emojis"}
- End with a question to engage your network
Return ONLY the post text, nothing else.`,

  facebook: `
Write a Facebook post about: "${input.topic}"
Tone: ${input.tone}
Constraints:
- 100-200 words, conversational and friendly
- ${input.includeHashtags ? "1-2 hashtags maximum" : "No hashtags"}
- ${input.includeEmojis ? "Use emojis naturally" : "No emojis"}
- Encourage reactions and comments
- Personal, community-oriented tone
Return ONLY the post text, nothing else.`,
};

export async function POST(request: NextRequest) {
  try {
    const body: GenerateCaptionInput = await request.json();
    const { topic, platforms, tone, includeEmojis, includeHashtags } = body;

    if (!topic || !platforms?.length) {
      return NextResponse.json(
        { error: "topic and platforms are required" },
        { status: 400 }
      );
    }

    const captions: PlatformContent = {};

    // Generate captions for all platforms in parallel
    await Promise.all(
      platforms.map(async (platform) => {
        const promptFn = PLATFORM_PROMPTS[platform];
        if (!promptFn) return;

        const prompt =
          typeof promptFn === "function"
            ? promptFn({ topic, platforms, tone, includeEmojis, includeHashtags })
            : promptFn;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are an expert social media copywriter who creates platform-optimized content.
You understand each platform's unique culture, character limits, and best practices.
Always return ONLY the post content — no explanations, no quotes around the text.`,
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 500,
          temperature: 0.8,
        });

        let caption = response.choices[0]?.message?.content?.trim() ?? "";

        // Enforce Twitter char limit
        if (platform === "twitter" && caption.length > 280) {
          caption = caption.slice(0, 277) + "...";
        }

        captions[platform] = caption;
      })
    );

    return NextResponse.json({ captions });
  } catch (error: unknown) {
    console.error("Caption generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate captions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
