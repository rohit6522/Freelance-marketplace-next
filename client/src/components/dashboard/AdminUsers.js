"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Avatar from "@/components/ui/Avatar";
import { EmptyState, ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { useAuth } from "@/hooks/useAuth";
import { cn, formatMonthYear } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "", label: "All Statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const ROLE_FILTERS = [
  { value: "", label: "All Roles" },
  { value: "client", label: "Clients" },
  { value: "freelancer", label: "Freelancers" },
  { value: "admin", label: "Admins" },
];

export default function AdminUsers({ initialStatus = "" }) {
  const { user: currentUser } = useAuth();
  const [status, setStatus] = useState(initialStatus);
  const [role, setRole] = useState("");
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
      const res = await adminService.listUsers({ status, role, q, page, limit: 15 });
      setState({ data: res.data, loading: false, error: "" });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, [status, role, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (target) => {
    setBusyId(target._id);
    try {
      const res = await adminService.setUserStatus(target._id, !target.isActive);
      toast.success(res.message);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const users = state.data?.users ?? [];
  const pagination = state.data?.pagination;

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // USERS"
        title="User Management"
        subtitle="Inspect member accounts, filter by role or status, and suspend or reactivate access."
      />

      <div className="bg-surface-container-lowest p-space-md shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-xs">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value || "all-s"}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={cn(
                "px-space-sm py-1.5 font-label-sm text-label-sm uppercase whitespace-nowrap transition-colors",
                status === f.value
                  ? "bg-on-surface text-surface-container-lowest font-bold"
                  : "bg-surface-container-low text-on-surface hover:bg-surface-container"
              )}
            >
              {f.label}
            </button>
          ))}

          <span className="text-outline-variant mx-1 hidden sm:inline">|</span>

          {ROLE_FILTERS.map((f) => (
            <button
              key={f.value || "all-r"}
              type="button"
              aria-pressed={role === f.value}
              onClick={() => {
                setRole(f.value);
                setPage(1);
              }}
              className={cn(
                "px-space-sm py-1.5 font-label-sm text-label-sm uppercase whitespace-nowrap transition-colors",
                role === f.value
                  ? "bg-primary text-on-primary font-bold"
                  : "bg-surface-container-low text-on-surface hover:bg-surface-container"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Search name or email..."
          aria-label="Search users"
          className="bg-surface-container-low border border-outline-variant px-3 py-1.5 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-on-surface lg:w-64"
        />
      </div>

      {state.error && <ErrorPanel message={state.error} onRetry={load} />}

      {state.loading && !state.data && (
        <div className="space-y-space-sm">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-surface-container-lowest animate-pulse" />
          ))}
        </div>
      )}

      {state.data && users.length === 0 && (
        <EmptyState icon="group_off" title="No users found" text="Try clearing your search or status filters." />
      )}

      {users.length > 0 && (
        <div className="bg-surface-container-lowest shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low font-code-sm text-code-sm uppercase text-on-surface-variant">
                <th scope="col" className="p-space-md">Member</th>
                <th scope="col" className="p-space-md">Role</th>
                <th scope="col" className="p-space-md">Activity</th>
                <th scope="col" className="p-space-md">Status</th>
                <th scope="col" className="p-space-md text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body-sm text-body-sm">
              {users.map((u) => {
                const isProtected = u._id === currentUser._id || u.role === "admin";
                const busy = busyId === u._id;

                return (
                  <tr key={u._id} className="hover:bg-surface-container-low/50">
                    <td className="p-space-md">
                      <div className="flex items-center gap-space-sm">
                        <Avatar user={u} size="w-9 h-9" shape="square" />
                        <div className="min-w-0">
                          {u.role === "freelancer" ? (
                            <Link
                              href={`/freelancers/${u._id}`}
                              className="font-label-md text-label-md text-on-surface font-bold hover:text-primary block truncate"
                            >
                              {u.name}
                            </Link>
                          ) : (
                            <span className="font-label-md text-label-md text-on-surface font-bold block truncate">
                              {u.name}
                            </span>
                          )}
                          <span className="font-code-sm text-code-sm text-on-surface-variant block truncate">
                            {u.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-space-md">
                      <span className="font-code-sm text-code-sm uppercase bg-surface-container px-2 py-0.5 border border-outline-variant">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-space-md font-code-sm text-code-sm text-on-surface-variant">
                      {u.orderCount} orders · {u.gigCount} gigs · Joined {formatMonthYear(u.createdAt)}
                    </td>
                    <td className="p-space-md">
                      <span
                        className={cn(
                          "font-code-sm text-code-sm uppercase px-2 py-0.5 font-bold",
                          u.isActive
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-error-container text-on-error-container"
                        )}
                      >
                        {u.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="p-space-md text-right">
                      {isProtected ? (
                        <span className="font-code-sm text-code-sm text-on-surface-variant uppercase">Protected</span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleStatus(u)}
                          className={cn(
                            "px-space-sm py-1.5 font-label-sm text-label-sm uppercase font-bold transition-colors disabled:opacity-60",
                            u.isActive
                              ? "border border-error text-error hover:bg-error hover:text-on-error"
                              : "bg-primary text-on-primary hover:bg-primary-container"
                          )}
                        >
                          {busy ? "Working..." : u.isActive ? "Suspend" : "Reactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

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
