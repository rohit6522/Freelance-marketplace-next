import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminDisputes from "@/components/dashboard/AdminDisputes";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Dispute Resolution" };

export default function AdminDisputesPage() {
  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminDisputes />
    </ProtectedRoute>
  );
}
