"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import Icon from "@/components/ui/Icon";
import Price from "@/components/ui/Price";
import { FieldError, FormAlert, SquareCheckbox } from "@/components/auth/FormParts";
import * as orderService from "@/services/orderService";
import * as paymentService from "@/services/paymentService";
import * as uploadService from "@/services/uploadService";
import { loadRazorpayScript } from "@/lib/razorpay";
import { formatBytes } from "@/lib/orders";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useAuth } from "@/hooks/useAuth";
import { applyApiErrors } from "@/lib/forms";
import { cn } from "@/lib/utils";

const addOnKey = (a, index) => a._id || a.title || String(index);

export default function CheckoutPanel({ summary, initialAddOnKeys = [], compact = false, onClose }) {
  const { gigId, slug, title, image, seller, tier, pkg, addOns = [] } = summary;
  const { user } = useAuth();
  const { format } = useCurrency();
  const [order, setOrder] = useState(null);
  const [formErrors, setFormErrors] = useState([]);
  const [method, setMethod] = useState("simulated");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [files, setFiles] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState(() => initialAddOnKeys);
  const idempotencyRef = useRef(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `gc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    let cancelled = false;
    paymentService
      .getConfig()
      .then((res) => {
        if (!cancelled && res?.data?.razorpayEnabled) {
          setRazorpayEnabled(true);
          setMethod("razorpay");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedAddOns = useMemo(
    () => addOns.filter((a, i) => selectedKeys.includes(addOnKey(a, i))),
    [addOns, selectedKeys]
  );

  const addOnTotal = useMemo(
    () => selectedAddOns.reduce((sum, a) => sum + (Number(a.price) || 0), 0),
    [selectedAddOns]
  );
  const addOnDays = useMemo(
    () => selectedAddOns.reduce((sum, a) => sum + (Number(a.deliveryDays) || 0), 0),
    [selectedAddOns]
  );
  const totalInr = (Number(pkg.price) || 0) + addOnTotal;
  const totalDays = (Number(pkg.deliveryDays) || 1) + addOnDays;

  const toggleAddOn = (key) => {
    setSelectedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { requirements: "", acknowledge: false }, mode: "onTouched" });

  const requirements = watch("requirements");
  const acknowledged = watch("acknowledge");

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    const problem = uploadService.validateFiles(picked, files.length);
    if (problem) {
      toast.error(problem);
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  };

  const onSubmit = async (values) => {
    setFormErrors([]);
    try {
      let requirementFiles = [];
      if (files.length > 0) {
        const uploaded = await uploadService.uploadFiles(files);
        requirementFiles = uploaded.data.files;
      }

      const payload = {
        gigId,
        tier,
        requirements: values.requirements.trim(),
        selectedAddOns: selectedKeys,
        requirementFiles,
        idempotencyKey: idempotencyRef.current,
      };

      if (method === "razorpay") {
        if (!razorpayEnabled) {
          throw new Error("Razorpay keys are not configured. Please choose Instant Demo Escrow.");
        }
        const [Razorpay, orderRes] = await Promise.all([
          loadRazorpayScript(),
          paymentService.createRazorpayOrder({ gigId, tier, selectedAddOns: selectedKeys }),
        ]);

        const rzpData = orderRes.data;
        const verifiedOrder = await new Promise((resolve, reject) => {
          const rzp = new Razorpay({
            key: rzpData.keyId,
            amount: rzpData.amount,
            currency: rzpData.currency || "INR",
            name: "GigCraft",
            description: `${title} (${pkg.name})`,
            order_id: rzpData.razorpayOrderId,
            prefill: {
              name: user?.name || "",
              email: user?.email || "",
            },
            theme: { color: "#0053db" },
            modal: {
              ondismiss: () => reject(new Error("Razorpay checkout window was closed before completing payment.")),
            },
            handler: async (response) => {
              try {
                const verifyRes = await paymentService.verifyRazorpayOrder({
                  ...payload,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                resolve(verifyRes.data.order);
              } catch (verifyErr) {
                reject(verifyErr);
              }
            },
          });
          rzp.on("payment.failed", (evt) => {
            reject(new Error(evt?.error?.description || "Razorpay test payment failed."));
          });
          rzp.open();
        });

        setOrder(verifiedOrder);
        toast.success("Razorpay payment verified and order placed!");
      } else {
        const res = await orderService.createOrder(payload);
        setOrder(res.data.order);
        toast.success("Order placed in demo escrow");
      }

      if (!compact) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setFormErrors(applyApiErrors(err, setError, { requirements: "requirements" }));
    }
  };

  /* ------------------------------ Success ------------------------------ */
  if (order) {
    return (
      <div className={cn(!compact && "max-w-3xl mx-auto px-margin-sm lg:px-margin py-space-xl")}>
        <div className="bg-surface-container-lowest border border-outline-variant shadow-sm p-space-md sm:p-space-lg lg:p-space-xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-primary-fixed border border-primary mb-space-sm">
            <Icon name="check_circle" filled className="text-primary text-sm" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-primary-fixed font-semibold">
              ORDER PLACED
            </span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Order {order.orderNumber}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 mb-space-lg">
            Your payment of <strong className="text-on-surface"><Price amount={order.amount} /></strong> is held safely in
            escrow via{" "}
            <strong className="text-on-surface">
              {order.paymentProvider === "razorpay" ? "Razorpay Test Mode" : "Instant Demo Escrow"}
            </strong>
            . {seller.name} can now review your requirements and accept the order.
          </p>

          <div className="border border-outline-variant mb-space-lg">
            <div className="bg-surface-container-low px-space-md py-space-xs font-code-sm text-code-sm uppercase tracking-wider text-on-surface-variant font-bold">
              MILESTONE PLAN (FUNDS RELEASED AFTER APPROVAL)
            </div>
            <ul className="divide-y divide-outline-variant">
              {order.milestones.map((milestone, index) => (
                <li key={milestone._id} className="flex items-center justify-between gap-space-md px-space-md py-space-sm">
                  <div className="min-w-0">
                    <p className="font-label-md text-label-md text-on-surface">
                      {index + 1}. {milestone.title}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{milestone.description}</p>
                  </div>
                  <span className="font-code-sm text-code-sm text-on-surface font-bold whitespace-nowrap">
                    <Price amount={milestone.amount} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-space-sm">
            <Link
              href={`/orders?id=${order._id}`}
              onClick={onClose}
              className="flex-1 text-center bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider py-space-sm font-bold border border-primary hover:bg-primary-container transition-colors"
            >
              View My Orders
            </Link>
            <a
              href={orderService.invoiceUrl(order._id)}
              className="flex-1 text-center bg-surface-container-high text-on-surface font-label-md text-label-md uppercase tracking-wider py-space-sm font-bold border border-outline-variant hover:bg-surface-container transition-colors inline-flex items-center justify-center gap-1"
            >
              <Icon name="picture_as_pdf" className="text-body-md" />
              Download Invoice
            </a>
            {!compact && (
              <Link
                href="/explore"
                className="flex-1 text-center bg-surface-container-lowest text-on-surface font-label-md text-label-md uppercase tracking-wider py-space-sm font-bold border border-on-surface hover:bg-surface-container-high transition-colors"
              >
                Keep Browsing
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ Checkout ------------------------------ */
  return (
    <div className={cn(!compact && "max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl")}>
      {!compact && (
        <>
          <Link
            href={`/gigs/${slug}`}
            className="inline-flex items-center gap-1 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant hover:text-primary mb-space-md"
          >
            <Icon name="arrow_back" className="text-sm" />
            Back to gig
          </Link>

          <div className="inline-flex items-center gap-space-xs bg-surface-container-high px-space-xs py-0.5 mb-space-sm ml-space-sm">
            <span className="w-1.5 h-1.5 bg-primary" />
            <span className="font-code-sm text-code-sm text-on-surface font-semibold tracking-widest uppercase">
              Checkout // Escrow Protection
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight uppercase mb-space-lg">
            Place your order
          </h1>
        </>
      )}

      <div className={cn("grid grid-cols-1 gap-space-lg items-start", compact ? "lg:grid-cols-12" : "lg:grid-cols-12")}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant shadow-sm p-space-md sm:p-space-lg space-y-space-md"
        >
          {/* Requirements */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="checkout-requirements" className="block font-label-md text-label-md text-on-surface">
                Project requirements <span className="text-primary font-bold">*</span>
              </label>
              <span className="font-code-sm text-code-sm text-on-surface-variant">{requirements.length}/3000</span>
            </div>
            <textarea
              id="checkout-requirements"
              rows={compact ? 5 : 8}
              maxLength={3000}
              placeholder="Describe your goals, target users, references, brand assets and deadlines..."
              aria-invalid={errors.requirements ? "true" : undefined}
              className={cn(
                "w-full px-space-md py-2.5 bg-surface-container-lowest border text-on-surface font-body-md text-body-md focus:border-2 focus:border-on-surface focus:outline-none resize-y",
                errors.requirements ? "border-error" : "border-outline"
              )}
              {...register("requirements", {
                required: "Please describe your project",
                validate: (v) => v.trim().length >= 10 || "Requirements must be at least 10 characters",
                maxLength: { value: 3000, message: "Requirements cannot exceed 3000 characters" },
              })}
            />
            <FieldError message={errors.requirements?.message} />
          </div>

          {/* Requirement Attachments */}
          <div>
            <span className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
              Reference Attachments <span className="text-on-surface-variant normal-case">(optional, up to 5 files)</span>
            </span>
            <label className="inline-flex items-center gap-1 px-space-md py-2 bg-surface-container-low border border-outline-variant font-label-sm text-label-sm uppercase font-bold cursor-pointer hover:bg-surface-container">
              <Icon name="attach_file" className="text-body-sm" />
              Attach brief / assets
              <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.zip" onChange={pickFiles} className="sr-only" />
            </label>
            {files.length > 0 && (
              <ul className="mt-space-xs space-y-1">
                {files.map((file, idx) => (
                  <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-2 bg-surface-container-low px-space-sm py-1 font-code-sm text-code-sm">
                    <span className="truncate">
                      {file.name} <span className="text-on-surface-variant">({formatBytes(file.size)})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${file.name}`}
                      className="text-on-surface-variant hover:text-error"
                    >
                      <Icon name="close" className="text-[14px]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Add-ons */}
          {addOns.length > 0 && (
            <div>
              <span className="block font-label-sm text-label-sm uppercase text-on-surface mb-1">
                Optional Gig Extras
              </span>
              <div className="space-y-space-xs">
                {addOns.map((extra, idx) => {
                  const key = addOnKey(extra, idx);
                  const checked = selectedKeys.includes(key);
                  return (
                    <label
                      key={key}
                      className={cn(
                        "flex items-start justify-between gap-space-sm p-space-sm border cursor-pointer transition-colors",
                        checked ? "border-primary bg-primary-fixed/20" : "border-outline-variant bg-surface-container-low"
                      )}
                    >
                      <span className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(key)}
                          className="mt-1 accent-primary"
                        />
                        <span>
                          <span className="font-label-sm text-label-sm font-bold text-on-surface block">{extra.title}</span>
                          {extra.description && (
                            <span className="font-body-sm text-body-sm text-on-surface-variant block">{extra.description}</span>
                          )}
                          {extra.deliveryDays > 0 && (
                            <span className="font-code-sm text-code-sm text-on-surface-variant">+{extra.deliveryDays} day(s)</span>
                          )}
                        </span>
                      </span>
                      <span className="font-code-sm text-code-sm font-bold text-primary shrink-0">
                        +<Price amount={extra.price} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div>
            <span className="block font-label-sm text-label-sm uppercase text-on-surface mb-space-xs">
              Payment Method
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
              <button
                type="button"
                disabled={!razorpayEnabled}
                onClick={() => setMethod("razorpay")}
                className={cn(
                  "text-left p-space-sm border transition-colors",
                  method === "razorpay" ? "border-primary bg-primary-fixed/25" : "border-outline-variant bg-surface-container-low",
                  !razorpayEnabled && "opacity-55 cursor-not-allowed"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-bold uppercase text-on-surface">Razorpay Test Mode</span>
                  <Icon name="payments" className="text-primary text-body-md" />
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {razorpayEnabled
                    ? "Test card / UPI / NetBanking with server-side HMAC-SHA256 verification."
                    : "Not configured on server yet (add RAZORPAY_KEY_ID & SECRET in .env)."}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMethod("simulated")}
                className={cn(
                  "text-left p-space-sm border transition-colors",
                  method === "simulated" ? "border-primary bg-primary-fixed/25" : "border-outline-variant bg-surface-container-low"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-bold uppercase text-on-surface">Instant Demo Escrow</span>
                  <Icon name="shield" filled className="text-primary text-body-md" />
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Zero-charge simulated escrow protected with idempotency safeguards.
                </p>
              </button>
            </div>
          </div>

          <SquareCheckbox
            id="checkout-ack-chk"
            checked={acknowledged}
            error={errors.acknowledge?.message}
            registration={register("acknowledge", { required: "Please confirm escrow checkout terms before placing order" })}
          >
            I understand funds are held in sandbox/demo escrow and settled in INR (shown in active currency).
          </SquareCheckbox>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-space-lg bg-primary-container text-on-primary font-headline-sm text-headline-sm uppercase tracking-wide border border-primary-container hover:bg-primary transition-colors shadow-sm flex items-center justify-center gap-space-sm disabled:opacity-75 disabled:cursor-not-allowed"
          >
            <span>
              {isSubmitting
                ? "Processing..."
                : `${method === "razorpay" ? "Pay via Razorpay Test" : "Confirm Demo Escrow"} · ${format(totalInr)}`}
            </span>
            <Icon name={isSubmitting ? "sync" : "arrow_forward"} className={cn("text-lg", isSubmitting && "animate-spin")} />
          </button>

          {formErrors.length > 0 && (
            <FormAlert variant="error">
              {formErrors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </FormAlert>
          )}
        </form>

        {/* Order summary */}
        <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant lg:sticky lg:top-24">
          <div className="bg-surface-container-low px-space-md py-space-xs font-code-sm text-code-sm uppercase tracking-wider text-on-surface-variant font-bold">
            ORDER SUMMARY
          </div>

          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="w-full h-36 object-cover border-b border-outline-variant" />
          )}

          <div className="p-space-md space-y-space-md">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold line-clamp-2">{title}</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">by {seller.name}</p>
            </div>

            <div className="bg-surface-container-low p-space-md">
              <div className="flex items-center justify-between mb-space-xs">
                <span className="font-label-md text-label-md uppercase text-on-surface font-bold">{pkg.name} Package</span>
                <span className="font-code-sm text-code-sm text-primary font-bold">
                  <Price amount={pkg.price} />
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">{pkg.description}</p>
              <div className="font-code-sm text-code-sm text-on-surface-variant space-y-1">
                <div className="flex justify-between">
                  <span>DELIVERY</span>
                  <span className="text-on-surface font-bold">
                    {totalDays} {totalDays === 1 ? "DAY" : "DAYS"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>REVISIONS</span>
                  <span className="text-on-surface font-bold">
                    {pkg.unlimitedRevisions || pkg.revisions === -1 ? "UNLIMITED" : pkg.revisions}
                  </span>
                </div>
              </div>
            </div>

            <div className="font-code-sm text-code-sm space-y-1 border-t border-outline-variant pt-space-sm">
              <div className="flex justify-between text-on-surface-variant">
                <span>PACKAGE PRICE</span>
                <span><Price amount={pkg.price} /></span>
              </div>
              {selectedAddOns.length > 0 && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>ADD-ONS ({selectedAddOns.length})</span>
                  <span><Price amount={addOnTotal} /></span>
                </div>
              )}
              <div className="flex justify-between text-on-surface-variant">
                <span>PLATFORM FEE</span>
                <span><Price amount={0} /></span>
              </div>
              <div className="flex justify-between text-on-surface font-bold text-body-md pt-space-xs">
                <span>TOTAL</span>
                <span><Price amount={totalInr} /></span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
