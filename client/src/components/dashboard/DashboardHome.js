"use client";

import ClientOverview from "./ClientOverview";
import FreelancerOverview from "./FreelancerOverview";
import AdminOverview from "./AdminOverview";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardHome() {
  const { user } = useAuth();
  if (user.role === "admin") return <AdminOverview />;
  return user.role === "freelancer" ? <FreelancerOverview /> : <ClientOverview />;
}