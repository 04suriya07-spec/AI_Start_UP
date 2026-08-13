"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Sparkles,
  Download,
  Save,
  X,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import { InvoiceData, Currency, CURRENCY_SYMBOLS, computeTotals } from "../../../lib/types";
import { saveInvoice, generateInvoiceNumber } from "../../../lib/storage";

// ---------------------------------------------------------------------------
// Validation schema
// ---------------------------------------------------------------------------
const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description required"),
  quantity: z.coerce.number().min(0.01, "Must be > 0"),
  rate: z.coerce.number().min(0, "Must be >= 0"),
  amount: z.number(),
});

const partySchema = z.object({
  companyName: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  address: z.string(),
  city: z.string(),
  country: z.string(),
});

const formSchema = z.object({
  invoiceNumber: z.string().min(1),
  date: z.string().min(1),
  dueDate: z.string().min(1),
  currency: z.enum(["USD", "EUR", "GBP", "INR"]),
  from: partySchema,
  to: partySchema,
  lineItems: z.array(lineItemSchema).min(1, "Add at least one item"),
  taxRate: z.coerce.number().min(0).max(100),
  discount: z.coerce.number().min(0).max(100),
  notes: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function todayStr() {
  return format(new Date(), "yyyy-MM-dd");
}
function defaultDue() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return format(d, "yyyy-MM-dd");
}

// ---------------------------------------------------------------------------
// AI Suggest Modal
// ---------------------------------------------------------------------------
function AISuggestModal({
  currency,
  onClose,
  onApply,
}: {
  currency: Currency;
  onClose: () => void;
  onApply: (items: { description: string; quantity: number; rate: number }[]) => void;
}) {
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!projectType.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/suggest-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectType, budget, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      onApply(data.items);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="text-blue-600 w-5 h-5" />
            <h2 className="text-lg font-bold text-gray-900">AI Suggest Items</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project / Service Type *
            </label>
            <input
              className="input-field"
              placeholder="e.g. Website redesign for a restaurant"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Budget (optional)
            </label>
            <input
              className="input-field"
              placeholder="e.g. 3000"
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={generate}
            disabled={loading || !projectType.trim()}
            className="flex-1 btn-primary flex items-center justify-center gap-2"
          >
            {loading ? (
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Live Preview Panel
// ---------------------------------------------------------------------------
function LivePreview({ values, sym }: { values: Partial<FormValues>; sym: string }) {
  const items = values.lineItems ?? [];
  const totals = computeTotals({
    lineItems: items.map((i) => ({ ...i, amount: (i.quantity ?? 0) * (i.rate ?? 0) })),
    taxRate: values.taxRate ?? 0,
    discount: values.discount ?? 0,
  });
  const fmt = (n: number) => `${sym}${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-sm sticky top-6">
      <div className="flex justify-between items-start mb-6">
        <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
          {(values.from?.companyName ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">INVOICE</p>
          <p className="text-gray-500 text-xs mt-1">{values.invoiceNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide mb-1">From</p>
          <p className="font-semibold">{values.from?.companyName || "—"}</p>
          <p className="text-gray-500">{values.from?.email || ""}</p>
        </div>
        <div>
          <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide mb-1">To</p>
          <p className="font-semibold">{values.to?.companyName || "—"}</p>
          <p className="text-gray-500">{values.to?.email || ""}</p>
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-3 grid grid-cols-2 gap-2 mb-5">
        <div>
          <p className="text-xs text-gray-500">Issue Date</p>
          <p className="font-medium">{values.date || "—"}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Due Date</p>
          <p className="font-medium">{values.dueDate || "—"}</p>
        </div>
      </div>

      {items.length > 0 && (
        <table className="w-full mb-5">
          <thead>
            <tr className="bg-blue-600 text-white text-xs">
              <th className="text-left py-2 px-2 rounded-l">Description</th>
              <th className="text-right py-2 px-2">Qty</th>
              <th className="text-right py-2 px-2 rounded-r">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className={i % 2 === 0 ? "" : "bg-gray-50"}>
                <td className="py-2 px-2 text-xs">{item.description || "—"}</td>
                <td className="py-2 px-2 text-xs text-right">{item.quantity}</td>
                <td className="py-2 px-2 text-xs text-right">
                  {fmt((item.quantity ?? 0) * (item.rate ?? 0))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="space-y-1 text-right">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span><span>{fmt(totals.subtotal)}</span>
        </div>
        {(values.discount ?? 0) > 0 && (
          <div className="flex justify-between text-gray-600">
            <span>Discount ({values.discount}%)</span><span>-{fmt(totals.discountAmount)}</span>
          </div>
        )}
        {(values.taxRate ?? 0) > 0 && (
          <div className="flex justify-between text-gray-600">
            <span>Tax ({values.taxRate}%)</span><span>{fmt(totals.taxAmount)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base bg-blue-600 text-white px-3 py-2 rounded-lg mt-2">
          <span>Total</span><span>{fmt(totals.total)}</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function NewInvoicePage() {
  const router = useRouter();
  const [showAI, setShowAI] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } =
    useForm<FormValues>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        invoiceNumber: "",
        date: todayStr(),
        dueDate: defaultDue(),
        currency: "USD",
        from: { companyName: "", email: "", address: "", city: "", country: "" },
        to: { companyName: "", email: "", address: "", city: "", country: "" },
        lineItems: [{ id: uuidv4(), description: "", quantity: 1, rate: 0, amount: 0 }],
        taxRate: 0,
        discount: 0,
        notes: "",
      },
    });

  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });
  const watchedValues = watch();
  const currency = watch("currency") as Currency;
  const sym = CURRENCY_SYMBOLS[currency] ?? "$";

  // Generate invoice number on mount
  useEffect(() => {
    setValue("invoiceNumber", generateInvoiceNumber());
  }, [setValue]);

  // Sync amount for each line item
  const lineItems = watch("lineItems");
  useEffect(() => {
    lineItems.forEach((item, idx) => {
      const amount = (item.quantity ?? 0) * (item.rate ?? 0);
      if (item.amount !== amount) {
        setValue(`lineItems.${idx}.amount`, amount);
      }
    });
  }, [lineItems, setValue]);

  const buildInvoiceData = (values: FormValues): InvoiceData => ({
    id: uuidv4(),
    invoiceNumber: values.invoiceNumber,
    date: values.date,
    dueDate: values.dueDate,
    currency: values.currency,
    from: values.from,
    to: values.to,
    lineItems: values.lineItems.map((item) => ({
      ...item,
      amount: item.quantity * item.rate,
    })),
    taxRate: values.taxRate,
    discount: values.discount,
    notes: values.notes,
    status: "draft",
  });

  const onSave = handleSubmit((values) => {
    setSaving(true);
    try {
      saveInvoice(buildInvoiceData(values));
      router.push("/");
    } finally {
      setSaving(false);
    }
  });

  const onDownload = handleSubmit(async (values) => {
    setDownloading(true);
    try {
      const invoice = buildInvoiceData(values);
      saveInvoice(invoice);
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoice),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Failed to generate PDF: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setDownloading(false);
    }
  });

  const applyAIItems = useCallback(
    (items: { description: string; quantity: number; rate: number }[]) => {
      const newItems = items.map((item) => ({
        id: uuidv4(),
        description: item.description,
        quantity: item.quantity,
        rate: item.rate,
        amount: item.quantity * item.rate,
      }));
      setValue("lineItems", newItems);
      setShowAI(false);
    },
    [setValue]
  );

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelCls = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="min-h-screen bg-gray-50">
      {showAI && (
        <AISuggestModal
          currency={currency}
          onClose={() => setShowAI(false)}
          onApply={applyAIItems}
        />
      )}

      {/* Topbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <FileText className="text-blue-600 w-6 h-6" />
          <h1 className="text-xl font-bold text-gray-900">New Invoice</h1>
        </div>
        <div className="flex gap-3">
          <button onClick={() => router.push("/")} className="btn-secondary">
            Cancel
          </button>
          <button onClick={onSave} disabled={saving} className="btn-secondary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Draft"}
          </button>
          <button onClick={onDownload} disabled={downloading} className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" />
            {downloading ? "Generating…" : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ---------------------------------------------------------------- */}
        {/* LEFT — FORM                                                      */}
        {/* ---------------------------------------------------------------- */}
        <div className="space-y-6">
          {/* Invoice details */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-bold text-gray-900 mb-4">Invoice Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Invoice Number</label>
                <input className={inputCls} {...register("invoiceNumber")} />
              </div>
              <div>
                <label className={labelCls}>Currency</label>
                <select className={inputCls} {...register("currency")}>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="INR">INR — Indian Rupee</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Issue Date</label>
                <input type="date" className={inputCls} {...register("date")} />
              </div>
              <div>
                <label className={labelCls}>Due Date</label>
                <input type="date" className={inputCls} {...register("dueDate")} />
              </div>
            </div>
          </section>

          {/* From / To */}
          {(["from", "to"] as const).map((party) => (
            <section key={party} className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-base font-bold text-gray-900 mb-4 capitalize">
                {party === "from" ? "From (Your Details)" : "To (Client Details)"}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelCls}>Company / Name *</label>
                  <input className={inputCls} {...register(`${party}.companyName`)} />
                  {errors[party]?.companyName && (
                    <p className="text-red-500 text-xs mt-1">{errors[party]?.companyName?.message}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Email *</label>
                  <input type="email" className={inputCls} {...register(`${party}.email`)} />
                  {errors[party]?.email && (
                    <p className="text-red-500 text-xs mt-1">{errors[party]?.email?.message}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Address</label>
                  <input className={inputCls} {...register(`${party}.address`)} />
                </div>
                <div>
                  <label className={labelCls}>City</label>
                  <input className={inputCls} {...register(`${party}.city`)} />
                </div>
                <div>
                  <label className={labelCls}>Country</label>
                  <input className={inputCls} {...register(`${party}.country`)} />
                </div>
              </div>
            </section>
          ))}

          {/* Line Items */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-bold text-gray-900">Line Items</h2>
              <button
                type="button"
                onClick={() => setShowAI(true)}
                className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition"
              >
                <Sparkles className="w-4 h-4" /> AI Suggest Items
              </button>
            </div>

            <div className="space-y-3">
              {/* Header */}
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide px-1">
                <div className="col-span-5">Description</div>
                <div className="col-span-2">Qty</div>
                <div className="col-span-2">Rate</div>
                <div className="col-span-2">Amount</div>
                <div className="col-span-1"></div>
              </div>

              {fields.map((field, idx) => {
                const qty = watch(`lineItems.${idx}.quantity`) ?? 0;
                const rate = watch(`lineItems.${idx}.rate`) ?? 0;
                const amount = qty * rate;
                return (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-5">
                      <input
                        className={inputCls}
                        placeholder="Service description"
                        {...register(`lineItems.${idx}.description`)}
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        step="0.01"
                        className={inputCls}
                        {...register(`lineItems.${idx}.quantity`)}
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        step="0.01"
                        className={inputCls}
                        {...register(`lineItems.${idx}.rate`)}
                      />
                    </div>
                    <div className="col-span-2">
                      <div className="px-3 py-2 bg-gray-50 rounded-lg text-sm font-medium text-gray-700 border border-gray-200">
                        {sym}{amount.toFixed(2)}
                      </div>
                    </div>
                    <div className="col-span-1 flex justify-center">
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(idx)}
                          className="text-gray-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => append({ id: uuidv4(), description: "", quantity: 1, rate: 0, amount: 0 })}
              className="mt-4 flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-800 transition"
            >
              <Plus className="w-4 h-4" /> Add Line Item
            </button>
          </section>

          {/* Tax, Discount, Notes */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-bold text-gray-900 mb-4">Summary & Notes</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Tax Rate (%)</label>
                <input type="number" step="0.01" min="0" max="100" className={inputCls} {...register("taxRate")} />
              </div>
              <div>
                <label className={labelCls}>Discount (%)</label>
                <input type="number" step="0.01" min="0" max="100" className={inputCls} {...register("discount")} />
              </div>
              <div className="col-span-2">
                <label className={labelCls}>Notes / Terms</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder="Payment terms, thank you note, bank details..."
                  {...register("notes")}
                />
              </div>
            </div>
          </section>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* RIGHT — LIVE PREVIEW                                             */}
        {/* ---------------------------------------------------------------- */}
        <div>
          <h2 className="text-base font-bold text-gray-900 mb-4">Live Preview</h2>
          <LivePreview values={watchedValues} sym={sym} />
        </div>
      </div>

      <style jsx global>{`
        .btn-primary {
          background: #2563EB;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          transition: background 0.15s;
          cursor: pointer;
          border: none;
        }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-secondary {
          background: white;
          color: #374151;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          border: 1px solid #d1d5db;
          transition: background 0.15s;
          cursor: pointer;
        }
        .btn-secondary:hover { background: #f9fafb; }
        .input-field {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input-field:focus { ring: 2px; border-color: #2563EB; }
      `}</style>
    </div>
  );
}
