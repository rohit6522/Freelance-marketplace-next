"use client";

import { useCallback } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { ActionLink, ErrorPanel, PageHeader, StatCard } from "./DashboardParts";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useApiData } from "@/hooks/useApiData";
import * as adminService from "@/services/adminService";

export default function AdminOverview() {
  const { format } = useCurrency();
  const fetcher = useCallback(() => adminService.overview(), []);
  const { data, error, loading, reload } = useApiData(fetcher);

  const users = data?.users;
  const gigs = data?.gigs;
  const orders = data?.orders;
  const moderation = data?.moderation;
  const escrow = data?.escrow;

  return (
    <>
      <PageHeader
        eyebrow="DASHBOARD // ADMIN"
        title="Platform Moderation"
        subtitle="Review flagged feedback, manage user accounts, and monitor platform health."
        action={<ActionLink href="/dashboard/admin/reviews">Moderation Queue</ActionLink>}
      />

      {error && <ErrorPanel message={error} onRetry={reload} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        <StatCard
          label="Open Disputes"
          value={orders ? String(orders.disputed ?? 0) : "—"}
          hint="ESCROW FROZEN"
          icon="gavel"
          href="/dashboard/admin/disputes"
          highlight={Boolean(orders?.disputed)}
          loading={loading && !data}
        />
        <StatCard
          label="Reported Reviews"
          value={moderation ? String(moderation.reportedReviews) : "—"}
          hint="NEEDS REVIEW"
          icon="flag"
          href="/dashboard/admin/reviews"
          highlight={Boolean(moderation?.reportedReviews)}
          loading={loading && !data}
        />
        <StatCard
          label="Active Users"
          value={users ? String(users.totalActive) : "—"}
          hint={users ? `${users.clients} CLIENTS · ${users.freelancers} FREELANCERS · ${users.suspended} SUSPENDED` : undefined}
          icon="group"
          href="/dashboard/admin/users"
          loading={loading && !data}
        />
        <StatCard
          label="Escrow Held"
          value={escrow ? format(escrow.held) : "—"}
          hint={escrow ? `RELEASED: ${format(escrow.released)}` : undefined}
          icon="shield"
          loading={loading && !data}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        <section className="bg-surface-container-lowest p-space-md shadow-sm space-y-space-sm">
          <div className="flex items-center justify-between border-b border-outline-variant pb-space-xs">
            <h2 className="font-headline-sm text-headline-sm uppercase text-on-surface">Catalog &amp; Orders</h2>
            <Icon name="monitoring" className="text-primary text-lg" />
          </div>
          <dl className="grid grid-cols-2 gap-space-sm pt-space-xs">
            <div className="bg-surface-container-low p-space-sm">
              <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Published Gigs</dt>
              <dd className="font-headline-md text-headline-md text-on-surface font-bold">
                {gigs ? gigs.published : "—"}
              </dd>
            </div>
            <div className="bg-surface-container-low p-space-sm">
              <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Paused Gigs</dt>
              <dd className="font-headline-md text-headline-md text-on-surface font-bold">
                {gigs ? gigs.paused : "—"}
              </dd>
            </div>
            <div className="bg-surface-container-low p-space-sm">
              <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Active Orders</dt>
              <dd className="font-headline-md text-headline-md text-on-surface font-bold">
                {orders ? orders.active : "—"}
              </dd>
            </div>
            <div className="bg-surface-container-low p-space-sm">
              <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Completed Orders</dt>
              <dd className="font-headline-md text-headline-md text-on-surface font-bold">
                {orders ? orders.completed : "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between gap-space-md">
          <div>
            <div className="flex items-center justify-between border-b border-outline-variant pb-space-xs mb-space-sm">
              <h2 className="font-headline-sm text-headline-sm uppercase text-on-surface">Moderation Actions</h2>
              <Icon name="gavel" className="text-primary text-lg" />
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {moderation?.hiddenReviews ?? 0} review(s) are currently hidden from public view. Hiding or restoring a
              review automatically recalculates gig and freelancer ratings.
            </p>
          </div>
          <div className="flex flex-wrap gap-space-sm">
            <Link
              href="/dashboard/admin/disputes"
              className="bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold px-space-md py-2 hover:bg-primary-container transition-colors"
            >
              Resolve Disputes
            </Link>
            <Link
              href="/dashboard/admin/gigs"
              className="bg-surface-container-lowest border border-on-surface text-on-surface font-label-sm text-label-sm uppercase font-bold px-space-md py-2 hover:bg-surface-container-low transition-colors"
            >
              Moderate Gigs
            </Link>
            <Link
              href="/dashboard/admin/categories"
              className="bg-surface-container-lowest border border-on-surface text-on-surface font-label-sm text-label-sm uppercase font-bold px-space-md py-2 hover:bg-surface-container-low transition-colors"
            >
              Manage Categories ({data?.categories ?? "—"})
            </Link>
            <Link
              href="/dashboard/admin/audit-logs"
              className="bg-surface-container-lowest border border-on-surface text-on-surface font-label-sm text-label-sm uppercase font-bold px-space-md py-2 hover:bg-surface-container-low transition-colors"
            >
              Audit Logs
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
