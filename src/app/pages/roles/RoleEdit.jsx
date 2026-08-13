import { useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Save,
  Shield,
  Info,
  KeyRound,
  Loader2,
  Search,
  Check,
} from "lucide-react";
import {
  useGetRoleDetailQuery,
  useGetPermissionsQuery,
  useUpdateRoleMutation,
} from "../../../store/api/roleandPermissionApi";
import toast from "react-hot-toast";

function RoleEditForm({ role, isUpdating, updateRole, navigate }) {
  const [formData, setFormData] = useState({
    name: role.name || "",
    description: role.description || "",
  });
  const [selectedPermissions, setSelectedPermissions] = useState(
    () => (role.permissions || []).map((permission) => permission.id)
  );
  const [permissionSearch, setPermissionSearch] = useState("");

  const { data: permissionsData, isLoading: permissionsLoading, isError: permissionsError } =
    useGetPermissionsQuery({});

  const permissions = permissionsData?.data?.items ?? permissionsData?.items ?? permissionsData ?? [];

  const filteredPermissions = useMemo(() => {
    const searchTerm = permissionSearch.trim().toLowerCase();
    if (!searchTerm) return permissions;
    return permissions.filter(
      (permission) =>
        permission.name?.toLowerCase().includes(searchTerm) ||
        permission.code?.toLowerCase().includes(searchTerm)
    );
  }, [permissions, permissionSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePermissionToggle = (permissionId) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleToggleAll = () => {
    const visibleIds = filteredPermissions.map((permission) => permission.id);
    const allVisibleSelected = visibleIds.every((id) => selectedPermissions.includes(id));
    if (allVisibleSelected) {
      setSelectedPermissions((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedPermissions((prev) => {
        const newSelections = new Set([...prev, ...visibleIds]);
        return [...newSelections];
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Role name is required");
      return;
    }

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description.trim(),
        permission_ids: selectedPermissions,
      };
      await updateRole({ id: role.id, ...payload }).unwrap();
      toast.success("Role updated successfully");
      navigate(`/roles/${role.id}`);
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to update role");
    }
  };

  const inputClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors";
  const labelClasses = "block text-sm font-medium text-foreground mb-1.5";

  return (
    <div className="max-w-4xl space-y-6">
      {/* Back button */}
      <Link
        to={`/roles/${role.id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Role Details
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Role</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update role information and permissions
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Role Information</h2>
          </div>

          <div>
            <label className={labelClasses}>
              Role Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Shield className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter role name"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Description</label>
            <div className="relative">
              <Info className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter role description"
                rows={4}
                className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors resize-y"
              />
            </div>
          </div>
        </div>

        {/* Permissions */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-base font-semibold text-foreground">Permissions</h2>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              {selectedPermissions.length} selected
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Select the permissions to assign to this role
          </p>

          {/* Permission search & select all */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={permissionSearch}
                onChange={(e) => setPermissionSearch(e.target.value)}
                placeholder="Search permissions..."
                className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={handleToggleAll}
              disabled={filteredPermissions.length === 0}
              className="inline-flex items-center justify-center gap-2 bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4" />
              {filteredPermissions.length > 0 &&
                filteredPermissions.every((permission) =>
                  selectedPermissions.includes(permission.id)
                )
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>

          {/* Permissions list */}
          {permissionsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : permissionsError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-red-500 text-4xl mb-3">⚠</div>
              <p className="text-sm font-medium text-foreground">Failed to load permissions</p>
              <p className="text-xs text-muted-foreground mt-1">
                There was an error fetching the permission list.
              </p>
            </div>
          ) : filteredPermissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-border rounded-xl">
              <KeyRound className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">
                {permissions.length === 0 ? "No permissions found" : "No permissions match your search"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
              {filteredPermissions.map((permission) => {
                const isSelected = selectedPermissions.includes(permission.id);
                return (
                  <label
                    key={permission.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${isSelected
                        ? "bg-primary/5 border-primary/40"
                        : "bg-secondary/20 border-border hover:border-primary/30"
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handlePermissionToggle(permission.id)}
                      className="mt-0.5 w-4 h-4 rounded border-border bg-background accent-primary shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">
                        {permission.name || "Unnamed Permission"}
                      </div>
                      {permission.code && (
                        <div className="text-xs text-muted-foreground truncate font-mono">
                          {permission.code}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to={`/roles/${role.id}`}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

const RoleEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: role, isLoading } = useGetRoleDetailQuery(id);
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load role</h2>
        <Link
          to="/roles"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Roles
        </Link>
      </div>
    );
  }

  return (
    <RoleEditForm
      key={role.id}
      role={role}
      isUpdating={isUpdating}
      updateRole={updateRole}
      navigate={navigate}
    />
  );
};

export default RoleEdit;