"use client";

import Modal from "@/components/ui/Modal";
import Icon from "@/components/ui/Icon";
import CheckoutPanel from "./CheckoutPanel";

export default function CheckoutModal({ open, onClose, summary, initialAddOnKeys = [] }) {
  return (
    <Modal open={open} onClose={onClose} label="Checkout" maxWidth="max-w-4xl">
      <div className="bg-surface-container-low px-space-lg py-space-md border-b border-outline-variant flex items-center justify-between">
        <div>
          <span className="font-code-sm text-code-sm uppercase tracking-widest text-primary font-bold block">
            GIGCRAFT // ESCROW CHECKOUT
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface uppercase font-bold">
            Complete Your Order
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="w-8 h-8 border border-outline-variant flex items-center justify-center hover:bg-on-surface hover:text-surface-container-lowest transition-colors"
        >
          <Icon name="close" className="text-[18px]" />
        </button>
      </div>
      <div className="p-space-md sm:p-space-lg max-h-[85vh] overflow-y-auto">
        <CheckoutPanel summary={summary} initialAddOnKeys={initialAddOnKeys} compact onClose={onClose} />
      </div>
    </Modal>
  );
}
