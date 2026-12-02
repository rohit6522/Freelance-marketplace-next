"use client";

import { useState } from "react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Icon from "@/components/ui/Icon";
import * as conversationService from "@/services/conversationService";

export default function CustomOfferModal({ open, onClose, conversationId, gigId, onSent }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("2500");
  const [deliveryDays, setDeliveryDays] = useState("5");
  const [revisions, setRevisions] = useState("2");
  const [unlimited, setUnlimited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("Please enter an offer title (at least 3 characters).");
      return;
    }
    const numPrice = Number(price);
    const numDays = Number(deliveryDays);
    if (!Number.isFinite(numPrice) || numPrice < 5 || numPrice > 100000) {
      setError("Price must be between 5 and 100000 INR.");
      return;
    }
    if (!Number.isInteger(numDays) || numDays < 1 || numDays > 90) {
      setError("Delivery timeline must be 1 to 90 days.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const res = await conversationService.sendOffer(conversationId, {
        title: title.trim(),
        description: description.trim() || undefined,
        price: numPrice,
        deliveryDays: numDays,
        revisions: unlimited ? -1 : Number(revisions) || 0,
        gigId: gigId || undefined,
      });
      toast.success("Custom offer sent");
      setTitle("");
      setDescription("");
      onSent?.(res.data.message);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Send custom offer" maxWidth="max-w-lg">
      <form onSubmit={submit} className="p-space-lg space-y-space-md">
        <div className="flex items-start justify-between border-b border-outline-variant pb-space-sm">
          <div>
            <span className="font-code-sm text-code-sm text-primary uppercase font-bold block">
              CUSTOM OFFER // IN-CHAT PROPOSAL
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface uppercase font-bold">
              Create Custom Offer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 border border-outline-variant flex items-center justify-center hover:bg-on-surface hover:text-surface-container-lowest"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>

        <div>
          <label htmlFor="offer-title" className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
            Offer Title *
          </label>
          <input
            id="offer-title"
            type="text"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Custom SaaS Dashboard + API Integration"
            className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
          />
        </div>

        <div>
          <label htmlFor="offer-desc" className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
            Scope &amp; Deliverables
          </label>
          <textarea
            id="offer-desc"
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe exactly what you will deliver..."
            className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
          <div>
            <label htmlFor="offer-price" className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
              Price (INR) *
            </label>
            <input
              id="offer-price"
              type="number"
              min="5"
              max="100000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
            />
          </div>
          <div>
            <label htmlFor="offer-days" className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
              Days *
            </label>
            <input
              id="offer-days"
              type="number"
              min="1"
              max="90"
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
              className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
            />
          </div>
          <div>
            <label htmlFor="offer-revs" className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
              Revisions
            </label>
            <input
              id="offer-revs"
              type="number"
              min="0"
              max="50"
              disabled={unlimited}
              value={revisions}
              onChange={(e) => setRevisions(e.target.value)}
              className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface disabled:opacity-50"
            />
            <label className="flex items-center gap-1.5 mt-1 font-code-sm text-[11px] text-on-surface cursor-pointer">
              <input type="checkbox" checked={unlimited} onChange={(e) => setUnlimited(e.target.checked)} className="accent-primary" />
              Unlimited (-1)
            </label>
          </div>
        </div>

        {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}

        <div className="flex justify-end gap-space-sm pt-space-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-space-md py-2 border border-outline text-on-surface font-label-sm text-label-sm uppercase"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-space-lg py-2 bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold hover:bg-primary-container disabled:opacity-60"
          >
            {busy ? "Sending..." : "Send Offer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
