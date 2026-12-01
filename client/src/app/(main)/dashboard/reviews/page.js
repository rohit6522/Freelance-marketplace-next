import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ReviewsDashboard from "@/components/dashboard/ReviewsDashboard";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <ProtectedRoute roles={[ROLES.CLIENT, ROLES.FREELANCER]}>
      <ReviewsDashboard />
    </ProtectedRoute>
  );
}