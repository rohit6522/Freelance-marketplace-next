import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminUsers from "@/components/dashboard/AdminUsers";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "User Management" };

export default async function AdminUsersPage({ searchParams }) {
  const { status } = await searchParams;
  const initialStatus = status === "active" || status === "suspended" ? status : "";

  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminUsers initialStatus={initialStatus} />
    </ProtectedRoute>
  );
}
