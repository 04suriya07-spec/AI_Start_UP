# AI Invoice Generator

A Next.js 15 application that generates professional PDF invoices with AI-powered line item suggestions via OpenAI.

## Features

- Create and manage invoices in a clean dashboard
- Two-column live preview as you type
- AI line item suggestions — describe your project and GPT-4o-mini fills in realistic items
- Download invoices as polished PDFs via @react-pdf/renderer
- LocalStorage persistence (no backend database required)
- Multi-currency: USD, EUR, GBP, INR
- Tax and discount support
- Status tracking: draft, sent, paid, overdue

## Setup

### 1. Install dependencies

```bash
cd 07-ai-invoice-generator
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Add your OpenAI API key to .env.local
```

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Usage

1. Click **New Invoice** on the dashboard
2. Fill in your details (From section) and client details (To section)
3. Add line items manually, or click **✨ AI Suggest Items** and describe your project
4. Set tax rate and discount if needed
5. Click **Download PDF** — the invoice is saved and the PDF downloads instantly

---

## Currencies Supported

| Code | Symbol | Currency |
|------|--------|----------|
| USD  | $      | US Dollar |
| EUR  | €      | Euro |
| GBP  | £      | British Pound |
| INR  | ₹      | Indian Rupee |

To add more currencies, update `CURRENCY_SYMBOLS` in `src/lib/types.ts` and add the option to the currency `<select>` in the form.

---

## Adding a Company Logo

In `src/components/InvoicePDF.tsx`, replace the letter-avatar block with an `<Image>` component from `@react-pdf/renderer`:

```tsx
import { Image } from "@react-pdf/renderer";

// Replace logoBox with:
<Image src="/path/to/logo.png" style={{ width: 72, height: 72 }} />
```

Place your logo in the `public/` folder and reference it as `/logo.png`.

---

## Project Structure

```
07-ai-invoice-generator/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard
│   │   ├── invoice/new/page.tsx        # Invoice builder
│   │   └── api/
│   │       ├── suggest-items/route.ts  # OpenAI line item suggestions
│   │       └── generate-pdf/route.ts   # PDF generation endpoint
│   ├── components/
│   │   └── InvoicePDF.tsx             # React-PDF invoice template
│   └── lib/
│       ├── types.ts                    # TypeScript interfaces
│       └── storage.ts                  # localStorage CRUD
├── package.json
├── .env.example
└── README.md
```

---

## License

MIT
