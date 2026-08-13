"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import { InvoiceData, computeTotals, CURRENCY_SYMBOLS } from "../lib/types";
import { format } from "date-fns";

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const BLUE = "#2563EB";
const LIGHT_BLUE = "#EFF6FF";
const GRAY = "#6B7280";
const DARK = "#111827";
const BORDER = "#E5E7EB";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: DARK,
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 48,
    backgroundColor: "#FFFFFF",
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 32,
  },
  logoBox: {
    width: 72,
    height: 72,
    backgroundColor: BLUE,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
  },
  invoiceTitle: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: BLUE,
  },
  invoiceNumber: {
    fontSize: 11,
    color: GRAY,
    marginTop: 4,
  },
  // Parties
  partiesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  partyBlock: {
    width: "45%",
  },
  partyLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: BLUE,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  partyName: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginBottom: 3,
  },
  partyDetail: {
    fontSize: 10,
    color: GRAY,
    lineHeight: 1.5,
  },
  // Date info strip
  infoStrip: {
    flexDirection: "row",
    backgroundColor: LIGHT_BLUE,
    borderRadius: 6,
    padding: 12,
    marginBottom: 24,
    gap: 24,
  },
  infoCell: {
    flex: 1,
  },
  infoCellLabel: {
    fontSize: 9,
    color: GRAY,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  infoCellValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
  },
  // Table
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: BLUE,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableHeaderCell: {
    color: "#FFFFFF",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableRowAlt: {
    backgroundColor: "#F9FAFB",
  },
  colDescription: { flex: 4 },
  colQty: { flex: 1, textAlign: "right" },
  colRate: { flex: 1.5, textAlign: "right" },
  colAmount: { flex: 1.5, textAlign: "right" },
  cellText: { fontSize: 10 },
  // Totals
  totalsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 24,
  },
  totalsBox: {
    width: "45%",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  totalsLabel: {
    fontSize: 10,
    color: GRAY,
  },
  totalsValue: {
    fontSize: 10,
  },
  totalFinalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    backgroundColor: BLUE,
    borderRadius: 4,
    paddingHorizontal: 10,
    marginTop: 4,
  },
  totalFinalLabel: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  totalFinalValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  // Notes
  notesSection: {
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 16,
    marginTop: 8,
  },
  notesLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: BLUE,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  notesText: {
    fontSize: 10,
    color: GRAY,
    lineHeight: 1.6,
  },
  // Footer
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    textAlign: "center",
    fontSize: 9,
    color: GRAY,
  },
});

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface Props {
  invoice: InvoiceData;
}

export function InvoicePDF({ invoice }: Props) {
  const sym = CURRENCY_SYMBOLS[invoice.currency] ?? "$";
  const fmt = (n: number) => `${sym}${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  const fmtDate = (d: string) => {
    try {
      return format(new Date(d), "MMM dd, yyyy");
    } catch {
      return d;
    }
  };

  const totals = computeTotals(invoice);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* ---------------------------------------------------------------- */}
        {/* HEADER                                                           */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>
              {invoice.from.companyName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* PARTIES                                                          */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.partiesRow}>
          <View style={styles.partyBlock}>
            <Text style={styles.partyLabel}>From</Text>
            <Text style={styles.partyName}>{invoice.from.companyName}</Text>
            <Text style={styles.partyDetail}>{invoice.from.email}</Text>
            <Text style={styles.partyDetail}>{invoice.from.address}</Text>
            <Text style={styles.partyDetail}>
              {invoice.from.city}
              {invoice.from.city && invoice.from.country ? ", " : ""}
              {invoice.from.country}
            </Text>
          </View>
          <View style={styles.partyBlock}>
            <Text style={styles.partyLabel}>Bill To</Text>
            <Text style={styles.partyName}>{invoice.to.companyName}</Text>
            <Text style={styles.partyDetail}>{invoice.to.email}</Text>
            <Text style={styles.partyDetail}>{invoice.to.address}</Text>
            <Text style={styles.partyDetail}>
              {invoice.to.city}
              {invoice.to.city && invoice.to.country ? ", " : ""}
              {invoice.to.country}
            </Text>
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* DATE INFO STRIP                                                  */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.infoStrip}>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>Invoice Date</Text>
            <Text style={styles.infoCellValue}>{fmtDate(invoice.date)}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>Due Date</Text>
            <Text style={styles.infoCellValue}>{fmtDate(invoice.dueDate)}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>Currency</Text>
            <Text style={styles.infoCellValue}>{invoice.currency}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>Status</Text>
            <Text style={[styles.infoCellValue, { textTransform: "capitalize" }]}>
              {invoice.status}
            </Text>
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* LINE ITEMS TABLE                                                 */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.table}>
          {/* Table header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colDescription]}>Description</Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colRate]}>Rate</Text>
            <Text style={[styles.tableHeaderCell, styles.colAmount]}>Amount</Text>
          </View>
          {/* Rows */}
          {invoice.lineItems.map((item, idx) => (
            <View
              key={item.id}
              style={[styles.tableRow, idx % 2 !== 0 ? styles.tableRowAlt : {}]}
            >
              <Text style={[styles.cellText, styles.colDescription]}>{item.description}</Text>
              <Text style={[styles.cellText, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.cellText, styles.colRate]}>{fmt(item.rate)}</Text>
              <Text style={[styles.cellText, styles.colAmount]}>{fmt(item.amount)}</Text>
            </View>
          ))}
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* TOTALS                                                           */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsValue}>{fmt(totals.subtotal)}</Text>
            </View>
            {invoice.discount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Discount ({invoice.discount}%)</Text>
                <Text style={styles.totalsValue}>-{fmt(totals.discountAmount)}</Text>
              </View>
            )}
            {invoice.taxRate > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Tax ({invoice.taxRate}%)</Text>
                <Text style={styles.totalsValue}>{fmt(totals.taxAmount)}</Text>
              </View>
            )}
            <View style={styles.totalFinalRow}>
              <Text style={styles.totalFinalLabel}>Total Due</Text>
              <Text style={styles.totalFinalValue}>{fmt(totals.total)}</Text>
            </View>
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* NOTES / TERMS                                                    */}
        {/* ---------------------------------------------------------------- */}
        {invoice.notes ? (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes &amp; Terms</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        ) : null}

        {/* ---------------------------------------------------------------- */}
        {/* FOOTER                                                           */}
        {/* ---------------------------------------------------------------- */}
        <Text style={styles.footer}>
          Thank you for your business — {invoice.from.companyName} · {invoice.from.email}
        </Text>
      </Page>
    </Document>
  );
}
