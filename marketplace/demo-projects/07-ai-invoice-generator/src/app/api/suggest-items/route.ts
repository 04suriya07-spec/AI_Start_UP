import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { projectType, budget, currency } = await req.json();

    if (!projectType) {
      return NextResponse.json({ error: "projectType is required" }, { status: 400 });
    }

    const prompt = `You are a professional freelance invoicing assistant.

A freelancer is creating an invoice for: "${projectType}"
${budget ? `Estimated budget: ${currency || "USD"} ${budget}` : ""}

Generate 4–6 realistic invoice line items for this project.
Return ONLY a valid JSON array with this exact structure (no markdown, no explanation):
[
  { "description": "string", "quantity": number, "rate": number }
]

Rules:
- description: clear, professional service description (max 60 chars)
- quantity: reasonable units (hours, pages, items, etc.)
- rate: per-unit price in ${currency || "USD"} (must be a positive number)
- The sum of (quantity * rate) should be reasonable for the project type${budget ? ` and close to ${budget}` : ""}
- Use industry-standard line items for the project type`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0].message.content ?? "{}";

    // The model returns { items: [...] } or just [...]
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Invalid JSON from AI" }, { status: 500 });
    }

    const items = Array.isArray(parsed)
      ? parsed
      : (parsed as Record<string, unknown>).items ?? (parsed as Record<string, unknown>).line_items ?? [];

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Unexpected AI response shape" }, { status: 500 });
    }

    return NextResponse.json({ items });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
