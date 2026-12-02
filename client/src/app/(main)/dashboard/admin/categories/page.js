import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminCategories from "@/components/dashboard/AdminCategories";
import { ROLES } from "@/lib/constants";

export const metadata = { title: "Categories Management" };

export default function AdminCategoriesPage() {
  return (
    <ProtectedRoute roles={[ROLES.ADMIN]}>
      <AdminCategories />
    </ProtectedRoute>
  );
}
