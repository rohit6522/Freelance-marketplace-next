"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Icon from "@/components/ui/Icon";
import { ErrorPanel, PageHeader } from "./DashboardParts";
import * as adminService from "@/services/adminService";
import { cn } from "@/lib/utils";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("category");
  const [sortOrder, setSortOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.listCategories();
      setCategories(res.data.categories ?? []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setIcon("category");
    setSortOrder("0");
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Category name must be at least 2 characters");
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: name.trim(),
        description: description.trim() || undefined,
        icon: icon.trim() || "category",
        sortOrder: Number(sortOrder) || 0,
      };
      if (editingId) {
        await adminService.updateCategory(editingId, body);
        toast.success("Category updated");
      } else {
        await adminService.createCategory(body);
        toast.success("Category created");
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat) => {
    try {
      await adminService.updateCategory(cat._id, { isActive: !cat.isActive });
      toast.success(cat.isActive ? "Category deactivated" : "Category activated");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (cat) => {
    try {
      await adminService.deleteCategory(cat._id);
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="ADMIN // GOVERNANCE"
        title="Category Management"
        subtitle="Create, reorder, activate/deactivate, or remove marketplace categories."
      />

      <form onSubmit={submit} className="bg-surface-container-lowest border border-outline-variant p-space-md space-y-space-sm">
        <h2 className="font-headline-sm text-headline-sm uppercase font-bold text-on-surface">
          {editingId ? "Edit Category" : "New Category"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-space-sm">
          <input
            type="text"
            placeholder="Name *"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
          />
          <input
            type="text"
            placeholder="Material Icon (e.g. code)"
            maxLength={60}
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
          />
          <input
            type="number"
            placeholder="Sort order"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
          />
          <div className="flex gap-space-xs">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold px-space-md py-2 hover:bg-primary-container disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-space-sm py-2 border border-outline font-label-sm text-label-sm uppercase"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
        <input
          type="text"
          placeholder="Short description (optional)"
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-outline bg-surface-container-lowest px-space-sm py-2 font-body-sm text-body-sm text-on-surface"
        />
      </form>

      {error && <ErrorPanel message={error} onRetry={load} />}

      {!loading && (
        <div className="bg-surface-container-lowest border border-outline-variant overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm min-w-[600px]">
            <thead>
              <tr className="bg-surface-container-low font-label-sm text-label-sm uppercase text-on-surface-variant">
                <th className="p-space-sm">Category</th>
                <th className="p-space-sm">Slug</th>
                <th className="p-space-sm">Order</th>
                <th className="p-space-sm">Gigs</th>
                <th className="p-space-sm">Status</th>
                <th className="p-space-sm text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-surface-container-low">
                  <td className="p-space-sm font-bold text-on-surface flex items-center gap-2">
                    <Icon name={cat.icon || "category"} className="text-primary text-body-md" />
                    {cat.name}
                  </td>
                  <td className="p-space-sm font-code-sm text-code-sm text-on-surface-variant">{cat.slug}</td>
                  <td className="p-space-sm font-code-sm text-code-sm">{cat.sortOrder}</td>
                  <td className="p-space-sm font-code-sm text-code-sm">{cat.gigCount}</td>
                  <td className="p-space-sm">
                    <span
                      className={cn(
                        "font-code-sm text-code-sm uppercase px-2 py-0.5 font-bold",
                        cat.isActive ? "bg-primary-container text-on-primary-container" : "bg-surface-dim text-on-surface-variant"
                      )}
                    >
                      {cat.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-space-sm text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(cat._id);
                        setName(cat.name);
                        setDescription(cat.description ?? "");
                        setIcon(cat.icon ?? "category");
                        setSortOrder(String(cat.sortOrder ?? 0));
                      }}
                      className="font-label-sm text-label-sm uppercase text-primary font-bold hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(cat)}
                      className="font-label-sm text-label-sm uppercase text-on-surface font-bold hover:underline"
                    >
                      {cat.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(cat)}
                      className="font-label-sm text-label-sm uppercase text-error font-bold hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
