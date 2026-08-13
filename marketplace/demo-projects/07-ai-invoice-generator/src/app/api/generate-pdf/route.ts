import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { InvoicePDF } from "../../../components/InvoicePDF";
import { InvoiceData } from "../../../lib/types";

export async function POST(req: NextRequest) {
  try {
    const invoice: InvoiceData = await req.json();

    if (!invoice || !invoice.id) {
      return NextResponse.json({ error: "Invalid invoice data" }, { status: 400 });
    }

    const element = React.createElement(InvoicePDF, { invoice });
    const buffer = await renderToBuffer(element);

    const filename = `invoice-${invoice.invoiceNumber}.pdf`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "PDF generation failed";
    console.error("[generate-pdf]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
