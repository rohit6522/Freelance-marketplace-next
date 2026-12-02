import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminAuditLogs from "@/components/dashboard/AdminAuditLogs";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Audit Activity Logs" };

export default function AdminAuditLogsPage() {
  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminAuditLogs />
    </ProtectedRoute>
  );
}
