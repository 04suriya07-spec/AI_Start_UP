export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number; // quantity * rate, computed
}

export interface PartyInfo {
  companyName: string;
  email: string;
  address: string;
  city: string;
  country: string;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";
export type Currency = "USD" | "EUR" | "GBP" | "INR";

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  date: string;           // ISO date string
  dueDate: string;        // ISO date string
  currency: Currency;
  from: PartyInfo;
  to: PartyInfo;
  lineItems: LineItem[];
  taxRate: number;        // percentage, e.g. 10 = 10%
  discount: number;       // percentage, e.g. 5 = 5%
  notes: string;
  status: InvoiceStatus;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

export function computeTotals(invoice: Pick<InvoiceData, "lineItems" | "taxRate" | "discount">): InvoiceTotals {
  const subtotal = invoice.lineItems.reduce((sum, item) => sum + item.amount, 0);
  const discountAmount = subtotal * (invoice.discount / 100);
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = afterDiscount * (invoice.taxRate / 100);
  const total = afterDiscount + taxAmount;
  return { subtotal, discountAmount, taxAmount, total };
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
};
