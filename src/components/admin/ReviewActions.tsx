"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  queueId: string;
  productId: string;
}

export default function ReviewActions({ queueId, productId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [notes, setNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  async function approve() {
    setLoading("approve");
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queueId, productId, action: "approve", notes }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Project approved and published!");
      router.refresh();
    } catch {
      toast.error("Failed to approve");
    } finally {
      setLoading(null);
    }
  }

  async function reject() {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    setLoading("reject");
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          queueId,
          productId,
          action: "reject",
          notes,
          rejectionReason,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Project rejected.");
      router.refresh();
    } catch {
      toast.error("Failed to reject");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
          Review Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="Internal notes..."
          className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm resize-none focus:border-[var(--primary)] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
          Rejection Reason <span className="text-red-400">(required if rejecting)</span>
        </label>
        <textarea
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          rows={3}
          placeholder="Explain clearly so the seller can fix and resubmit..."
          className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm resize-none focus:border-[var(--primary)] focus:outline-none"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={approve}
          disabled={loading !== null}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {loading === "approve" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="h-4 w-4" />
          )}
          Approve
        </button>
        <button
          onClick={reject}
          disabled={loading !== null}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-600/20 border border-red-600/30 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-50"
        >
          {loading === "reject" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          Reject
        </button>
      </div>
    </div>
  );
}
