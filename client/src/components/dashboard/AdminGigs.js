"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Price from "@/components/ui/Price";
import { EmptyState, ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { cn } from "@/lib/utils";

const STATUSES = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "paused", label: "Paused" },
  { value: "draft", label: "Draft" },
];

export default function AdminGigs() {
  const [status, setStatus] = useState("");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setQ(qInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [qInput]);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await adminService.listGigs({ status, q, page, limit: 15 });
      setState({ data: res.data, loading: false, error: "" });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, [status, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (gig) => {
    const nextStatus = gig.status === "published" ? "paused" : "published";
    setBusyId(gig._id);
    try {
      await adminService.setGigStatus(gig._id, { status: nextStatus });
      toast.success(`Gig ${nextStatus === "published" ? "published" : "paused"}`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const gigs = state.data?.gigs ?? [];
  const pagination = state.data?.pagination;

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // GOVERNANCE"
        title="Gig Moderation"
        subtitle="Inspect marketplace listings and pause or restore gigs for policy compliance."
      />

      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap gap-space-xs">
          {STATUSES.map((s) => (
            <button
              key={s.value || "all"}
              type="button"
              onClick={() => {
                setStatus(s.value);
                setPage(1);
              }}
              className={cn(
                "px-space-md py-1.5 font-label-sm text-label-sm uppercase font-bold",
                status === s.value ? "bg-on-surface text-surface-container-lowest" : "bg-surface-container-low text-on-surface"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Search gig titles or tags..."
          className="border border-outline bg-surface-container-lowest px-space-sm py-1.5 font-body-sm text-body-sm text-on-surface w-full sm:w-64"
        />
      </div>

      {state.error && <ErrorPanel message={state.error} onRetry={load} />}

      {!state.loading && gigs.length === 0 ? (
        <EmptyState icon="inventory_2" title="No gigs found" text="Adjust status or search query." />
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm min-w-[680px]">
            <thead>
              <tr className="bg-surface-container-low font-label-sm text-label-sm uppercase text-on-surface-variant">
                <th className="p-space-sm">Gig</th>
                <th className="p-space-sm">Freelancer</th>
                <th className="p-space-sm">Category</th>
                <th className="p-space-sm text-right">Starting</th>
                <th className="p-space-sm">Status</th>
                <th className="p-space-sm text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {gigs.map((gig) => (
                <tr key={gig._id} className="hover:bg-surface-container-low">
                  <td className="p-space-sm">
                    <Link href={`/gigs/${gig.slug}`} className="font-bold text-on-surface hover:text-primary line-clamp-1">
                      {gig.title}
                    </Link>
                  </td>
                  <td className="p-space-sm text-on-surface-variant">{gig.freelancer?.name ?? "—"}</td>
                  <td className="p-space-sm text-on-surface-variant">{gig.category?.name ?? "—"}</td>
                  <td className="p-space-sm text-right font-code-sm text-code-sm font-bold">
                    <Price amount={gig.startingPrice || 0} />
                  </td>
                  <td className="p-space-sm">
                    <span className="font-code-sm text-code-sm uppercase font-bold px-2 py-0.5 bg-surface-container">
                      {gig.status}
                    </span>
                  </td>
                  <td className="p-space-sm text-right">
                    {gig.status !== "draft" && (
                      <button
                        type="button"
                        disabled={busyId === gig._id}
                        onClick={() => toggleStatus(gig)}
                        className={cn(
                          "px-space-sm py-1 font-label-sm text-label-sm uppercase font-bold disabled:opacity-60",
                          gig.status === "published"
                            ? "bg-error text-on-error"
                            : "bg-primary text-on-primary"
                        )}
                      >
                        {gig.status === "published" ? "Pause Gig" : "Restore Gig"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
