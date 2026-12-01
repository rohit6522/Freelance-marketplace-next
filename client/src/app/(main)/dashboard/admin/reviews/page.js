import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminReviews from "@/components/dashboard/AdminReviews";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Reported Reviews" };

export default function AdminReviewsPage() {
  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminReviews />
    </ProtectedRoute>
  );
}
