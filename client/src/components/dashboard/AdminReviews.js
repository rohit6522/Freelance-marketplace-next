"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Icon from "@/components/ui/Icon";
import Avatar from "@/components/ui/Avatar";
import { EmptyState, ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { cn, timeAgo } from "@/lib/utils";

const FILTERS = [
  { value: "reported", label: "Reported" },
  { value: "hidden", label: "Hidden" },
  { value: "all", label: "All Reviews" },
];

export default function AdminReviews() {
  const [filter, setFilter] = useState("reported");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setQ(qInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [qInput]);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await adminService.listReviews({ filter, q, page, limit: 10 });
      setState({ data: res.data, loading: false, error: "" });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, [filter, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleVisibility = async (review) => {
    setBusyId(review._id);
    try {
      const res = await adminService.setReviewVisibility(review._id, !review.isHidden);
      toast.success(res.message);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const dismiss = async (review) => {
    setBusyId(review._id);
    try {
      const res = await adminService.dismissReports(review._id);
      toast.success(res.message);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const reviews = state.data?.reviews ?? [];
  const pagination = state.data?.pagination;

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // MODERATION"
        title="Reported Reviews"
        subtitle="Inspect user-flagged reviews, hide policy violations, or dismiss false reports."
      />

      <div className="bg-surface-container-lowest p-space-md shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(f.value);
                  setPage(1);
                }}
                className={cn(
                  "px-space-sm py-1.5 font-label-sm text-label-sm uppercase whitespace-nowrap transition-colors",
                  active ? "bg-on-surface text-surface-container-lowest font-bold" : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Search review text..."
          aria-label="Search reviews"
          className="bg-surface-container-low border border-outline-variant px-3 py-1.5 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-on-surface sm:w-64"
        />
      </div>

      {state.error && <ErrorPanel message={state.error} onRetry={load} />}

      {state.loading && !state.data && (
        <div className="space-y-space-md">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 bg-surface-container-lowest animate-pulse" />
          ))}
        </div>
      )}

      {state.data && reviews.length === 0 && (
        <EmptyState
          icon="verified_user"
          title="No reviews in this queue"
          text={filter === "reported" ? "There are currently no flagged reviews awaiting review." : "No matching reviews found."}
        />
      )}

      <div className="space-y-space-md">
        {reviews.map((review) => {
          const busy = busyId === review._id;
          const reports = review.reports ?? [];

          return (
            <article key={review._id} className="bg-surface-container-lowest border border-outline-variant p-space-md space-y-space-sm">
              <div className="flex flex-wrap items-start justify-between gap-space-sm border-b border-outline-variant pb-space-sm">
                <div className="flex items-center gap-space-sm">
                  <Avatar user={review.client} size="w-9 h-9" shape="square" />
                  <div>
                    <p className="font-label-md text-label-md text-on-surface font-bold">
                      {review.client?.name} &rarr; {review.freelancer?.name}
                    </p>
                    <p className="font-code-sm text-code-sm text-on-surface-variant">
                      {review.rating}★ ·{" "}
                      {review.gig ? (
                        <Link href={`/gigs/${review.gig.slug}`} className="underline hover:text-primary">
                          {review.gig.title}
                        </Link>
                      ) : (
                        "Deleted Gig"
                      )}{" "}
                      · <span suppressHydrationWarning>{timeAgo(review.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-space-xs">
                  {reports.length > 0 && (
                    <span className="bg-error-container text-on-error-container font-code-sm text-code-sm uppercase px-2 py-0.5 font-bold">
                      {reports.length} {reports.length === 1 ? "Report" : "Reports"}
                    </span>
                  )}
                  <span
                    className={cn(
                      "font-code-sm text-code-sm uppercase px-2 py-0.5 font-bold",
                      review.isHidden
                        ? "bg-surface-dim text-on-surface-variant"
                        : "bg-primary-container text-on-primary-container"
                    )}
                  >
                    {review.isHidden ? "Hidden" : "Visible"}
                  </span>
                </div>
              </div>

              <p className="font-body-md text-body-md text-on-surface">&ldquo;{review.comment}&rdquo;</p>

              {reports.length > 0 && (
                <div className="bg-surface-container-low border border-outline-variant p-space-sm space-y-1">
                  <span className="font-code-sm text-code-sm uppercase font-bold text-error block">
                    Report Details
                  </span>
                  <ul className="space-y-1">
                    {reports.map((rep, idx) => (
                      <li key={idx} className="font-body-sm text-body-sm text-on-surface">
                        <strong className="font-semibold">{rep.reportedBy?.name || "User"}</strong>{" "}
                        <span className="font-code-sm text-code-sm text-on-surface-variant">
                          ({rep.reportedBy?.role || "member"}):
                        </span>{" "}
                        {rep.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-space-xs pt-space-xs">
                {reports.length > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => dismiss(review)}
                    className="px-space-md py-1.5 border border-outline font-label-sm text-label-sm uppercase font-bold hover:bg-surface-container-low disabled:opacity-60"
                  >
                    Dismiss Reports
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => toggleVisibility(review)}
                  className={cn(
                    "px-space-md py-1.5 font-label-sm text-label-sm uppercase font-bold transition-colors disabled:opacity-60 flex items-center gap-1",
                    review.isHidden
                      ? "bg-primary text-on-primary hover:bg-primary-container"
                      : "bg-error text-on-error hover:opacity-90"
                  )}
                >
                  <Icon name={review.isHidden ? "visibility" : "visibility_off"} className="text-body-sm" />
                  {review.isHidden ? "Restore Review" : "Hide Review"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-surface-container-lowest p-space-xs shadow-sm">
          <button
            type="button"
            disabled={!pagination.hasPrev || state.loading}
            onClick={() => setPage((p) => p - 1)}
            className="px-space-md py-1.5 bg-surface-container-low font-label-sm text-label-sm uppercase font-bold disabled:opacity-50"
          >
            Prev
          </button>
          <span className="font-code-sm text-code-sm text-on-surface-variant">
            PAGE {pagination.page} OF {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNext || state.loading}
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
