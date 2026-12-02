import AuditLog from "../models/AuditLog.js";
import { getPagination, buildMeta } from "../utils/pagination.js";

export const recordAudit = async ({ actorId, action, targetType, targetId, summary, meta }, session) => {
  if (!actorId || !action || !summary) return null;
  const payload = {
    actor: actorId,
    action,
    targetType,
    targetId: targetId ? String(targetId) : undefined,
    summary,
    meta,
  };
  if (session) {
    const [created] = await AuditLog.create([payload], { session });
    return created;
  }
  return AuditLog.create(payload);
};

export const listAuditLogs = async (params = {}) => {
  const { targetType, action } = params;
  const { page, limit, skip } = getPagination(params, { defaultLimit: 25, maxLimit: 100 });
  const filter = {};
  if (targetType) filter.targetType = targetType;
  if (action) filter.action = action;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return { logs, pagination: buildMeta(total, page, limit) };
};
