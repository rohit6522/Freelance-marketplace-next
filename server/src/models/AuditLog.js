import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true, trim: true, maxlength: 80 },
    targetType: {
      type: String,
      enum: ["order", "gig", "user", "review", "category"],
      required: true,
    },
    targetId: { type: String, trim: true, maxlength: 64 },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ targetType: 1, createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);
