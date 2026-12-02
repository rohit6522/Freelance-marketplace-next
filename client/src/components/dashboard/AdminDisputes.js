"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Price from "@/components/ui/Price";
import { EmptyState, ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { cn, timeAgo } from "@/lib/utils";

const FILTERS = [
  { value: "open", label: "Open Disputes" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export default function AdminDisputes() {
  const [filter, setFilter] = useState("open");
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await adminService.listDisputes({ filter, page, limit: 10 });
      setState({ data: res.data, loading: false, error: "" });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, [filter, page]);

  useEffect(() => {
    load();
  }, [load]);

  const resolve = async (orderId, resolution) => {
    setBusyId(orderId);
    try {
      await adminService.resolveDispute(orderId, { resolution, note: notes[orderId]?.trim() || undefined });
      toast.success(`Dispute resolved via ${resolution}`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const disputes = state.data?.disputes ?? [];
  const pagination = state.data?.pagination;

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // GOVERNANCE"
        title="Dispute Resolution"
        subtitle="Review frozen escrow contracts and resolve via full client refund or seller payout."
      />

      <div className="flex flex-wrap items-center gap-space-xs">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              setFilter(item.value);
              setPage(1);
            }}
            className={cn(
              "px-space-md py-1.5 font-label-sm text-label-sm uppercase font-bold",
              filter === item.value ? "bg-on-surface text-surface-container-lowest" : "bg-surface-container-low text-on-surface"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {state.error && <ErrorPanel message={state.error} onRetry={load} />}

      {!state.loading && disputes.length === 0 ? (
        <EmptyState icon="gavel" title="No disputes found" text="Active or resolved order disputes will appear here." />
      ) : (
        <div className="space-y-space-md">
          {disputes.map((d) => {
            const isOpen = d.status === "disputed";
            const busy = busyId === d._id;
            return (
              <div key={d._id} className="bg-surface-container-lowest border border-outline-variant p-space-md space-y-space-sm">
                <div className="flex flex-wrap items-start justify-between gap-space-sm">
                  <div>
                    <div className="flex items-center gap-space-xs mb-1">
                      <span className="font-code-sm text-code-sm bg-surface-container px-2 py-0.5 font-bold">
                        #{d.orderNumber}
                      </span>
                      <span
                        className={cn(
                          "font-label-sm text-label-sm px-2 py-0.5 uppercase font-bold",
                          isOpen ? "bg-error text-on-error" : "bg-primary-container text-on-primary-container"
                        )}
                      >
                        {isOpen ? "Open Dispute" : `Resolved (${d.disputeResolution?.outcome || d.status})`}
                      </span>
                      {d.disputedAt && (
                        <span className="font-code-sm text-code-sm text-on-surface-variant">{timeAgo(d.disputedAt)}</span>
                      )}
                    </div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      {d.gig?.title || "Custom Offer Order"}
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Client: <strong className="text-on-surface">{d.client?.name}</strong> ({d.client?.email}) · Freelancer:{" "}
                      <strong className="text-on-surface">{d.freelancer?.name}</strong> ({d.freelancer?.email})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-headline-md text-headline-md text-primary font-bold block">
                      <Price amount={d.amount} />
                    </span>
                    <span className="font-code-sm text-code-sm text-on-surface-variant uppercase">
                      {d.payment?.provider === "razorpay" ? "Razorpay Test" : "Demo Escrow"} · {d.payment?.status}
                    </span>
                  </div>
                </div>

                {d.disputeReason && (
                  <div className="bg-surface-container-low p-space-sm border-l-4 border-error">
                    <span className="font-code-sm text-code-sm uppercase font-bold text-on-surface block">
                      Filed by {d.disputeBy?.name} ({d.disputeBy?.role})
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface whitespace-pre-line">{d.disputeReason}</p>
                  </div>
                )}

                {d.gig?.slug && (
                  <Link href={`/gigs/${d.gig.slug}`} className="inline-block font-code-sm text-code-sm text-primary uppercase hover:underline">
                    View Gig Page →
                  </Link>
                )}

                {isOpen ? (
                  <div className="pt-space-xs border-t border-outline-variant flex flex-col sm:flex-row gap-space-sm items-stretch sm:items-center">
                    <input
                      type="text"
                      maxLength={400}
                      placeholder="Optional admin resolution note..."
                      value={notes[d._id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [d._id]: e.target.value }))}
                      className="flex-1 border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
                    />
                    <div className="flex gap-space-xs">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => resolve(d._id, "refund")}
                        className="px-space-md py-2 bg-error text-on-error font-label-sm text-label-sm uppercase font-bold disabled:opacity-60"
                      >
                        Refund Client
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => resolve(d._id, "release")}
                        className="px-space-md py-2 bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold hover:bg-primary-container disabled:opacity-60"
                      >
                        Release to Seller
                      </button>
                    </div>
                  </div>
                ) : (
                  d.disputeResolution?.note && (
                    <p className="font-code-sm text-code-sm text-on-surface-variant">
                      Resolution note: {d.disputeResolution.note}
                    </p>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-space-sm">
          <button
            type="button"
            disabled={!pagination.hasPrev}
            onClick={() => setPage((p) => p - 1)}
            className="px-space-md py-1.5 bg-surface-container-low font-label-sm text-label-sm uppercase font-bold disabled:opacity-50"
          >
            Prev
          </button>
          <span className="font-code-sm text-code-sm">
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNext}
            onClick={() => setPage((p) => p + 1)}
            className="px-space-md py-1.5 bg-surface-container-low font-label-sm text-label-sm uppercase font-bold disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
