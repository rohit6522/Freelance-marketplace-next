import mongoose from "mongoose";
import { fileSchema } from "./sharedSchemas.js";

const customOfferSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 5, max: 100000 },
    deliveryDays: { type: Number, required: true, min: 1, max: 90 },
    revisions: { type: Number, default: 1, min: -1, max: 50 },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig" },
    freelancer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.type !== "system";
      },
    },
    type: { type: String, enum: ["text", "system", "offer"], default: "text" },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
      required: function () {
        if (this.type === "system") return true;
        if (this.type === "offer") return false;
        return !(this.attachments?.length > 0);
      },
    },
    offer: customOfferSchema,
    attachments: {
      type: [fileSchema],
      validate: [(arr) => arr.length <= 5, "At most 5 attachments"],
    },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

export default mongoose.model("Message", messageSchema);
