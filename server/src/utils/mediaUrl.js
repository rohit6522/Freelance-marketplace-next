const BLOCKED_HOST_RE = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+)$/i;

export const isAllowedMediaUrl = (url) => {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 1000) return false;

  if (trimmed.startsWith("/uploads/")) return true;

  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloud && trimmed.startsWith(`https://res.cloudinary.com/${cloud}/`)) return true;

  try {
    const parsed = new URL(trimmed);
    const allowHttp = process.env.NODE_ENV !== "production";
    if (parsed.protocol !== "https:" && !(allowHttp && parsed.protocol === "http:")) {
      return false;
    }
    if (BLOCKED_HOST_RE.test(parsed.hostname)) return false;
    return Boolean(parsed.hostname && parsed.hostname.includes("."));
  } catch {
    return false;
  }
};