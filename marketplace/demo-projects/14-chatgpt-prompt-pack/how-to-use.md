# How to Use This Prompt Pack

A practical guide to getting the most out of these 100 prompts.

---

## The Golden Rule: Context is Everything

AI models generate better output when you give them more context. Every prompt in this pack has `[BRACKETS]` for customization. The more specific you are, the better the result.

**Weak:** `[PRODUCT] = my app`
**Strong:** `[PRODUCT] = TaskFlow, a Kanban project management app for freelancers who work with 2-5 clients simultaneously. $15/month. Main competitors: Notion, Trello.`

The difference between mediocre and excellent output is almost always in how much context you provide.

---

## Prompt Engineering Principles

### 1. Set the Role
Start every prompt by telling the AI who it is:
```
You are a senior growth marketer with 10 years of B2B SaaS experience...
You are a seasoned sales coach who has trained 500+ SDRs...
You are a CTO reviewing code for a Series A startup...
```

This dramatically improves output quality because the model adopts that persona's knowledge and communication style.

### 2. Specify the Format
Tell the AI exactly how you want the output structured:
```
Format your response as:
- JSON with keys: title, body, subject_line
- A numbered list of exactly 5 items
- Markdown with H2 headers for each section
- Under 280 characters per item
```

### 3. Give Examples
The most powerful technique is few-shot prompting — show the model one example of what you want:
```
Example of the tone I want:
"Most founders think about pricing wrong. They start with costs, add a margin, and call it a day. Here's why that's backwards..."

Now write in this same voice about [TOPIC].
```

### 4. Add Constraints
Constraints make AI more creative, not less. Be specific about what NOT to do:
```
Do NOT use: "I hope this finds you well", "synergy", "leverage", "game-changer"
Do NOT start with: "Certainly!", "Great question!", "As an AI..."
Keep each email under 150 words
No more than 3 exclamation points in the entire piece
```

### 5. Ask for Alternatives
Always ask for multiple versions:
```
Generate 3 versions of this headline:
- Version 1: curiosity-driven
- Version 2: benefit-led
- Version 3: social proof angle
```

---

## How to Customize Prompts With Your Context

### Step 1: Fill in the brackets completely
Before pasting a prompt, replace every `[BRACKET]` with your specific information. Leave none blank.

### Step 2: Add your own examples
After the prompt, add:
```
For reference, here are 2 examples of my existing [CONTENT TYPE] that capture the tone I want:
[PASTE EXAMPLES]
```

### Step 3: Add your brand voice
Keep a "brand voice" snippet you paste at the end of content prompts:
```
Brand voice: Direct and confident. No corporate jargon. Conversational but never unprofessional. We say "you'll save 3 hours" not "our solution enables efficiency gains." Short sentences. Active voice.
```

### Step 4: Iterate in conversation
Don't expect perfection on the first try. Use follow-up prompts:
- "Make it shorter by 30%"
- "Rewrite the opening line to be more direct"
- "Adjust the tone to be less formal"
- "Add a specific example to point #3"
- "Make the CTA stronger"

---

## Chaining Prompts

Many of these prompts work best in sequence. Here are 3 powerful chains:

### Chain 1: Full Content Funnel
1. **Competitive Analysis** (05-business #4) → understand the market
2. **Landing Page Hero** (01-marketing #4) → craft the positioning
3. **Blog Post Outline** (03-content #1) → create SEO content
4. **Cold Email Sequence** (01-marketing #1) → reach your ICP
5. **Case Study** (03-content #8) → convert prospects with proof

### Chain 2: Full Sales Cycle
1. **Discovery Call Script** (02-sales #1) → qualify leads
2. **Sales Deck Narrative** (02-sales #9) → present effectively
3. **Proposal Executive Summary** (02-sales #6) → close the deal
4. **Objection Handling** (02-sales #2, #3, #4) → handle pushback
5. **Post-Demo Follow-Up** (02-sales #5) → follow up strategically

### Chain 3: SaaS Launch
1. **One-Page Business Plan** (05-business #1) → get aligned
2. **OKRs** (05-business #10) → set the quarter's goals
3. **Product Launch Email** (01-marketing #2) → announce the launch
4. **Onboarding Email** (01-marketing #17) → activate new users
5. **Investor Update** (05-business #19) → keep investors informed

---

## Best Models for Each Category

| Category | Best Model | Why |
|----------|-----------|-----|
| **Marketing copy** | GPT-4o / Claude Sonnet | Nuanced tone, follows formatting well |
| **Sales scripts** | GPT-4o | Understands conversation dynamics |
| **Long-form content** | Claude 3.5 Sonnet | Excellent at structured writing, less repetition |
| **Coding prompts** | GPT-4o / Claude Sonnet | Both excel at code |
| **Business analysis** | GPT-4o / Claude Opus | Complex reasoning |
| **Quick drafts** | GPT-4o-mini / Haiku | Fast and cheap for iteration |

**Recommendation:** Draft with GPT-4o-mini or Claude Haiku (fast and cheap), then polish the best version with GPT-4o or Claude Sonnet.

---

## Using These Prompts in Different Tools

### ChatGPT
1. Start a new conversation for each project
2. Set the model to GPT-4o for important prompts
3. Use "Custom Instructions" to always include your company context and brand voice

### Claude (claude.ai)
1. Claude handles long prompts better than most — don't be afraid to add full context
2. Use Projects to maintain context across conversations
3. Claude is particularly good at following complex formatting instructions

### API Usage (Automation)
These prompts work in any API workflow. For each prompt:
- Use the prompt text as the `user` message
- Add your brand voice as a `system` message
- Set temperature to 0.7-0.8 for creative copy, 0.2-0.4 for technical/analytical

---

## Common Mistakes to Avoid

1. **Too vague**: "Write a cold email for my SaaS" → always add product details, ICP, tone, length
2. **Ignoring the output**: If the first result is 70% good, iterate — don't start over
3. **Treating AI as a vending machine**: Have a back-and-forth. Ask follow-up questions.
4. **Not reading the output critically**: Always review for factual accuracy, especially for case studies or statistics
5. **Using AI output verbatim without editing**: Add your voice. Remove anything that sounds generic.

---

## Getting Better Results: Quick Reference

| Goal | What to add to your prompt |
|------|---------------------------|
| More specific output | More context and examples |
| Shorter output | "Keep this under [X] words" |
| Different tone | "Sound like [EXAMPLE]" or paste an example |
| More options | "Give me 5 variants of..." |
| Fix generic output | "Avoid clichés. Be more specific. Use data." |
| Fix wrong format | "Format as [X]. Example: [PASTE EXAMPLE]" |
| Fix length | "Cut by 40%. Keep only the most important points." |
| Fix tone | "Rewrite in a [casual/formal/urgent] tone" |
