import PDFDocument from "pdfkit";
import { formatMoney } from "../utils/money.js";

/**
 * Renders a PDF invoice buffer for a populated order and its payment record.
 */
export const buildOrderInvoicePdf = (order, payment) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.fontSize(20).font("Helvetica-Bold").text("GIGCRAFT // ORDER INVOICE", { align: "left" });
    doc.moveDown(0.3);
    doc.fontSize(10).font("Helvetica").fillColor("#444444").text(`Invoice ID: INV-${order.orderNumber}`);
    doc.text(`Order Number: ${order.orderNumber}`);
    doc.text(`Issued On: ${new Date(order.createdAt).toUTCString()}`);
    doc.text(`Order Status: ${String(order.status || "").replace(/_/g, " ").toUpperCase()}`);

    doc.moveDown(1);
    doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor("#cccccc").stroke();
    doc.moveDown(1);

    // Parties
    doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11).text("Parties");
    doc.font("Helvetica").fontSize(10).fillColor("#222222");
    doc.text(`Client (Buyer): ${order.client?.companyName || order.client?.name || "Client"}`);
    if (order.client?.country) doc.text(`Client Country: ${order.client.country}`);
    doc.text(`Freelancer (Seller): ${order.freelancer?.name || "Freelancer"}`);
    if (order.freelancer?.country) doc.text(`Freelancer Country: ${order.freelancer.country}`);

    doc.moveDown(1);

    // Service & Package
    doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11).text("Service Details");
    doc.font("Helvetica").fontSize(10).fillColor("#222222");
    doc.text(`Gig: ${order.gig?.title || "Service Order"}`);
    const pkg = order.selectedPackage || {};
    doc.text(`Package Tier: ${String(pkg.tier || "standard").toUpperCase()} (${pkg.name || "Package"})`);
    doc.text(`Delivery Timeline: ${pkg.deliveryDays || 1} day(s)`);
    doc.text(
      `Revisions Included: ${pkg.unlimitedRevisions || pkg.revisions === -1 ? "Unlimited" : pkg.revisions ?? 0}`
    );

    const addOns = order.selectedAddOns || [];
    const addOnTotal = addOns.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const basePackagePrice = Math.max(0, Number(order.amount || 0) - addOnTotal);

    doc.moveDown(1);
    doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11).text("Line Items");
    doc.font("Helvetica").fontSize(10).fillColor("#222222");
    doc.text(`1. ${pkg.name || "Selected"} Package: ${formatMoney(basePackagePrice)}`);
    addOns.forEach((extra, idx) => {
      doc.text(`${idx + 2}. Add-on (${extra.title}): ${formatMoney(extra.price)}`);
    });

    doc.moveDown(0.8);
    doc.font("Helvetica-Bold").fontSize(12).fillColor("#000000").text(`Total Paid: ${formatMoney(order.amount)}`);

    // Payment & Escrow summary
    doc.moveDown(1);
    doc.font("Helvetica-Bold").fontSize(11).text("Payment & Escrow Ledger");
    doc.font("Helvetica").fontSize(10).fillColor("#222222");
    doc.text(`Provider: ${payment?.provider === "razorpay" ? "Razorpay Test Mode" : "Instant Demo Escrow (Simulated)"}`);
    if (payment?.transactionId) doc.text(`Transaction Reference: ${payment.transactionId}`);
    if (payment?.razorpayOrderId) doc.text(`Razorpay Order ID: ${payment.razorpayOrderId}`);
    if (payment?.razorpayPaymentId) doc.text(`Razorpay Payment ID: ${payment.razorpayPaymentId}`);
    doc.text(`Escrow Status: ${String(payment?.status || "held").toUpperCase()}`);
    doc.text(`Released Amount: ${formatMoney(payment?.releasedAmount || 0)}`);
    doc.text(`Refunded Amount: ${formatMoney(payment?.refundedAmount || 0)}`);

    // Milestones
    if ((order.milestones || []).length > 0) {
      doc.moveDown(1);
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11).text("Milestones");
      doc.font("Helvetica").fontSize(10).fillColor("#222222");
      order.milestones.forEach((m, i) => {
        doc.text(`${i + 1}. ${m.title} — ${formatMoney(m.amount)} [${String(m.status || "upcoming").toUpperCase()}]`);
      });
    }

    doc.moveDown(2);
    doc.fontSize(8).fillColor("#666666").text("Generated automatically by GigCraft Freelance Marketplace.", { align: "center" });

    doc.end();
  });
