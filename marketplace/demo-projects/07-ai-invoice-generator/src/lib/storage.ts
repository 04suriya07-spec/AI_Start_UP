import { InvoiceData } from "./types";

const STORAGE_KEY = "ai_invoices";

function loadAll(): InvoiceData[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as InvoiceData[]) : [];
  } catch {
    return [];
  }
}

function persistAll(invoices: InvoiceData[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
}

export function saveInvoice(invoice: InvoiceData): void {
  const all = loadAll();
  const idx = all.findIndex((i) => i.id === invoice.id);
  if (idx >= 0) {
    all[idx] = invoice;
  } else {
    all.unshift(invoice); // newest first
  }
  persistAll(all);
}

export function getInvoices(): InvoiceData[] {
  return loadAll();
}

export function getInvoice(id: string): InvoiceData | undefined {
  return loadAll().find((i) => i.id === id);
}

export function deleteInvoice(id: string): void {
  persistAll(loadAll().filter((i) => i.id !== id));
}

export function generateInvoiceNumber(): string {
  const all = loadAll();
  const year = new Date().getFullYear();
  // Find the highest number this year
  const prefix = `INV-${year}-`;
  const existing = all
    .map((i) => i.invoiceNumber)
    .filter((n) => n.startsWith(prefix))
    .map((n) => parseInt(n.replace(prefix, ""), 10))
    .filter((n) => !isNaN(n));

  const next = existing.length > 0 ? Math.max(...existing) + 1 : 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}
