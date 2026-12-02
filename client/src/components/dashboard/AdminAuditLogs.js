"use client";

import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { formatDateTime } from "@/lib/orders";
import { cn } from "@/lib/utils";

const TARGETS = [
  { value: "", label: "All Events" },
  { value: "order", label: "Disputes / Orders" },
  { value: "gig", label: "Gigs" },
  { value: "user", label: "Users" },
  { value: "review", label: "Reviews" },
  { value: "category", label: "Categories" },
];

export default function AdminAuditLogs() {
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, loading: true, error: "" });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await adminService.listAuditLogs({ targetType, page, limit: 25 });
      setState({ data: res.data, loading: false, error: "" });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, [targetType, page]);

  useEffect(() => {
    load();
  }, [load]);

  const logs = state.data?.logs ?? [];
  const pagination = state.data?.pagination;

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // GOVERNANCE"
        title="Audit Activity Logs"
        subtitle="Immutable trail of administrative moderation, dispute resolutions, and catalog changes."
      />

      <div className="flex flex-wrap gap-space-xs">
        {TARGETS.map((item) => (
          <button
            key={item.value || "all"}
            type="button"
            onClick={() => {
              setTargetType(item.value);
              setPage(1);
            }}
            className={cn(
              "px-space-md py-1.5 font-label-sm text-label-sm uppercase font-bold",
              targetType === item.value ? "bg-on-surface text-surface-container-lowest" : "bg-surface-container-low text-on-surface"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {state.error && <ErrorPanel message={state.error} onRetry={load} />}

      {!state.loading && logs.length === 0 ? (
        <EmptyState icon="history" title="No audit logs yet" text="Moderation actions recorded by admins will appear here." />
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm min-w-[640px]">
            <thead>
              <tr className="bg-surface-container-low font-label-sm text-label-sm uppercase text-on-surface-variant">
                <th className="p-space-sm">Timestamp (UTC)</th>
                <th className="p-space-sm">Actor</th>
                <th className="p-space-sm">Action</th>
                <th className="p-space-sm">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-surface-container-low">
                  <td className="p-space-sm font-code-sm text-code-sm text-on-surface-variant whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="p-space-sm font-medium text-on-surface">
                    {log.actor?.name ?? "System"}
                    <span className="font-code-sm text-[11px] text-on-surface-variant block">{log.actor?.email}</span>
                  </td>
                  <td className="p-space-sm">
                    <span className="font-code-sm text-code-sm uppercase bg-surface-container px-2 py-0.5 font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-space-sm text-on-surface">{log.summary}</td>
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
