"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Avatar from "@/components/ui/Avatar";
import Price from "@/components/ui/Price";
import { formatDateTime } from "@/lib/orders";
import { cn } from "@/lib/utils";

export function SystemStamp({ text }) {
  return (
    <div className="flex items-center justify-center gap-space-sm py-space-xs">
      <div className="h-0.5 bg-surface-container-low flex-1" />
      <div className="flex items-center gap-space-xs bg-surface-container px-space-sm py-1 max-w-[80%]">
        <Icon name="verified_user" className="text-body-sm text-primary" />
        <span className="font-code-sm text-code-sm uppercase font-bold text-on-surface">SYSTEM: {text}</span>
      </div>
      <div className="h-0.5 bg-surface-container-low flex-1" />
    </div>
  );
}

const OFFER_STATUS = {
  pending: { label: "Pending Response", cls: "bg-secondary-fixed text-on-surface" },
  accepted: { label: "Accepted · Order Placed", cls: "bg-primary-container text-on-primary-container" },
  declined: { label: "Declined", cls: "bg-surface-dim text-on-surface-variant" },
};

export function MessageBubble({ message, isOwn, viewerRole, onAcceptOffer, onDeclineOffer, offerBusyId }) {
  if (message.type === "system") return <SystemStamp text={message.text} />;

  const isSeen = isOwn && (message.readBy?.length ?? 0) > 1;
  const offer = message.type === "offer" ? message.offer : null;
  const canClientAct = offer && offer.status === "pending" && !isOwn && viewerRole === "client";
  const busy = offerBusyId === message._id;

  return (
    <div className={cn("flex items-start gap-space-sm", isOwn && "flex-row-reverse")}>
      <Avatar user={message.sender} size="w-8 h-8" shape="square" className="shrink-0" />
      <div
        className={cn(
          "flex flex-col gap-space-xs p-space-md max-w-xl min-w-0",
          isOwn ? "bg-surface-container-high" : "bg-surface-container-low"
        )}
      >
        <div className="flex items-center justify-between gap-space-md">
          <span className="font-label-sm text-label-sm text-on-surface uppercase font-bold">
            {isOwn ? "You" : message.sender?.name}
          </span>
          <span className="font-code-sm text-code-sm text-on-surface-variant whitespace-nowrap">
            {formatDateTime(message.createdAt)} UTC
          </span>
        </div>

        {offer ? (
          <div className="bg-surface-container-lowest border border-outline-variant p-space-md space-y-space-sm min-w-[240px]">
            <div className="flex items-start justify-between gap-space-sm">
              <div>
                <span className="font-code-sm text-[11px] uppercase text-primary font-bold block">
                  Custom Offer
                </span>
                <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {offer.title}
                </h4>
              </div>
              <span className="font-headline-sm text-headline-sm text-primary font-bold shrink-0">
                <Price amount={offer.price} />
              </span>
            </div>

            {offer.description && (
              <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">
                {offer.description}
              </p>
            )}

            <div className="flex flex-wrap gap-space-sm font-code-sm text-code-sm text-on-surface-variant">
              <span>{offer.deliveryDays} {offer.deliveryDays === 1 ? "Day" : "Days"} Delivery</span>
              <span>•</span>
              <span>
                {offer.revisions === -1 ? "Unlimited Revisions" : `${offer.revisions} Revision(s)`}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs border-t border-outline-variant">
              <span
                className={cn(
                  "font-label-sm text-label-sm px-space-xs py-0.5 uppercase font-bold",
                  OFFER_STATUS[offer.status]?.cls ?? OFFER_STATUS.pending.cls
                )}
              >
                {OFFER_STATUS[offer.status]?.label ?? offer.status}
              </span>

              {canClientAct && (
                <div className="flex items-center gap-space-xs">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDeclineOffer?.(message._id)}
                    className="px-space-sm py-1 border border-outline text-on-surface font-label-sm text-label-sm uppercase hover:bg-error hover:text-on-error hover:border-error disabled:opacity-60"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAcceptOffer?.(message._id)}
                    className="px-space-sm py-1 bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold hover:bg-primary-container disabled:opacity-60"
                  >
                    {busy ? "Placing Order..." : "Accept & Pay Escrow"}
                  </button>
                </div>
              )}

              {offer.status === "accepted" && offer.order && (
                <Link
                  href={`/orders?id=${offer.order}`}
                  className="font-label-sm text-label-sm uppercase font-bold text-primary hover:underline"
                >
                  View Order →
                </Link>
              )}
            </div>
          </div>
        ) : (
          message.text && (
            <p className="font-body-sm text-body-sm text-on-surface whitespace-pre-line break-words">{message.text}</p>
          )
        )}

        {(message.attachments ?? []).length > 0 && (
          <div className="mt-space-xs pt-space-xs flex flex-wrap items-center gap-space-xs">
            {message.attachments.map((file) => (
              <a
                key={file.url}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-code-sm text-code-sm bg-surface-container-lowest px-space-xs py-0.5 text-on-surface font-semibold flex items-center gap-1 hover:text-primary"
              >
                <Icon name="attach_file" className="text-body-sm text-primary" />
                {file.name}
              </a>
            ))}
          </div>
        )}

        {isOwn && (
          <div className="flex items-center justify-end gap-1 font-code-sm text-[10px] uppercase text-on-surface-variant">
            <Icon name={isSeen ? "done_all" : "done"} className={cn("text-[13px]", isSeen && "text-primary")} />
            <span>{isSeen ? "Seen" : "Sent"}</span>
          </div>
        )}
      </div>
    </div>
  );
}
