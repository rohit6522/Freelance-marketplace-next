import { api } from "@/lib/api";

export const getPublic = (id) => api.get(`/freelancers/${id}`);
export const update = (body) => api.put("/freelancers/me", body);
