"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, FileText, DollarSign, Clock, CheckCircle } from "lucide-react";
import { InvoiceData, computeTotals, CURRENCY_SYMBOLS } from "../lib/types";
import { getInvoices, deleteInvoice } from "../lib/storage";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  sent: "bg-blue-100 text-blue-700",
  paid: "bg-green-100 text-green-700",
  overdue: "bg-red-100 text-red-700",
};

function fmt(n: number, sym: string) {
  return `${sym}${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);

  useEffect(() => {
    setInvoices(getInvoices());
  }, []);

  const handleDelete = (id: string) => {
    if (!confirm("Delete this invoice?")) return;
    deleteInvoice(id);
    setInvoices(getInvoices());
  };

  // Stats
  const totalInvoiced = invoices.reduce((sum, inv) => {
    const sym = CURRENCY_SYMBOLS[inv.currency] ?? "$";
    return sum + computeTotals(inv).total;
  }, 0);

  const totalPaid = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, inv) => sum + computeTotals(inv).total, 0);

  const totalPending = invoices
    .filter((i) => i.status === "sent" || i.status === "draft")
    .reduce((sum, inv) => sum + computeTotals(inv).total, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <FileText className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Invoices</h1>
            <p className="text-xs text-gray-500">AI-powered invoice generator</p>
          </div>
        </div>
        <button
          onClick={() => router.push("/invoice/new")}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> New Invoice
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <DollarSign className="text-blue-600 w-5 h-5" />
              </div>
              <p className="text-sm text-gray-500 font-medium">Total Invoiced</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalInvoiced.toFixed(0)}</p>
            <p className="text-xs text-gray-400 mt-1">{invoices.length} invoice{invoices.length !== 1 ? "s" : ""}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-green-600 w-5 h-5" />
              </div>
              <p className="text-sm text-gray-500 font-medium">Paid</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalPaid.toFixed(0)}</p>
            <p className="text-xs text-gray-400 mt-1">
              {invoices.filter((i) => i.status === "paid").length} invoice(s)
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Clock className="text-yellow-600 w-5 h-5" />
              </div>
              <p className="text-sm text-gray-500 font-medium">Pending</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalPending.toFixed(0)}</p>
            <p className="text-xs text-gray-400 mt-1">
              {invoices.filter((i) => i.status === "sent" || i.status === "draft").length} invoice(s)
            </p>
          </div>
        </div>

        {/* Invoice List */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Invoices</h2>
          </div>

          {invoices.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium text-gray-500">No invoices yet</p>
              <p className="text-sm mt-1">Create your first invoice to get started</p>
              <button
                onClick={() => router.push("/invoice/new")}
                className="mt-5 flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition mx-auto"
              >
                <Plus className="w-4 h-4" /> Create Invoice
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-500 font-semibold uppercase tracking-wide bg-gray-50">
                  <th className="text-left px-6 py-3">Invoice #</th>
                  <th className="text-left px-4 py-3">Client</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-right px-4 py-3">Amount</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-right px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.map((inv) => {
                  const sym = CURRENCY_SYMBOLS[inv.currency] ?? "$";
                  const total = computeTotals(inv).total;
                  return (
                    <tr key={inv.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <span className="font-medium text-blue-600 text-sm">{inv.invoiceNumber}</span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-gray-900">{inv.to.companyName || "—"}</p>
                        <p className="text-xs text-gray-400">{inv.to.email}</p>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">{inv.date}</td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-900">{fmt(total, sym)}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[inv.status]}`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => router.push(`/invoice/new?id=${inv.id}`)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(inv.id)}
                            className="text-gray-400 hover:text-red-500 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
