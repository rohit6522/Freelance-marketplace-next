import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminGigs from "@/components/dashboard/AdminGigs";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Gig Moderation" };

export default function AdminGigsPage() {
  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminGigs />
    </ProtectedRoute>
  );
}
