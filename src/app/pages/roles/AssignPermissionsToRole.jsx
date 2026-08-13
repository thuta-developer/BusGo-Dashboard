import { useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft, Save, Shield, KeyRound, Loader2, Search, Check,
} from "lucide-react";
import {
  useGetRoleDetailQuery,
  useGetPermissionsQuery,
  useAssignPermissionsToRoleMutation,
} from "../../../store/api/roleandPermissionApi";
import toast from "react-hot-toast";

const inputClasses =
  "w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors";

function AssignPermissionsForm({ role, isAssigning, assignPermissions, navigate }) {
  const [selected, setSelected] = useState(() =>
    (role.permissions || []).map((p) => p.id)
  );
  const [search, setSearch] = useState("");

  const { data: permsData, isLoading, isError } = useGetPermissionsQuery({});
  const permissions = permsData?.data?.items ?? permsData?.items ?? permsData ?? [];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return permissions;
    return permissions.filter(
      (p) =>
        p.name?.toLowerCase().includes(term) ||
        p.code?.toLowerCase().includes(term)
    );
  }, [permissions, search]);

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleAll = () => {
    const ids = filtered.map((p) => p.id);
    const allSelected = ids.every((id) => selected.includes(id));
    if (allSelected) {
      setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelected((prev) => [...new Set([...prev, ...ids])]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await assignPermissions({ role_id: role.id, permission_ids: selected }).unwrap();
      toast.success("Permissions assigned successfully");
      navigate(`/roles/${role.id}`);
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to assign permissions");
    }
  };

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((p) => selected.includes(p.id));

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to={`/roles/${role.id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Role Details
      </Link>

      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
          <Shield className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Assign Permissions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage permissions for role:{" "}
            <span className="font-medium text-foreground">
              {role.name || "Unnamed Role"}
            </span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-base font-semibold text-foreground">Permissions</h2>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              {selected.length} selected
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Select the permissions to assign to this role
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search permissions..."
                className={inputClasses}
              />
            </div>
            <button
              type="button"
              onClick={toggleAll}
              disabled={filtered.length === 0}
              className="inline-flex items-center justify-center gap-2 bg-secondary/50 border border-border rounded-lg px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4" />
              {allVisibleSelected ? "Deselect All" : "Select All"}
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-red-500 text-4xl mb-3">⚠</div>
              <p className="text-sm font-medium text-foreground">Failed to load permissions</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-border rounded-xl">
              <KeyRound className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">
                {permissions.length === 0
                  ? "No permissions found"
                  : "No permissions match your search"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
              {filtered.map((permission) => {
                const isSelected = selected.includes(permission.id);
                return (
                  <label
                    key={permission.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-primary/5 border-primary/40"
                        : "bg-secondary/20 border-border hover:border-primary/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggle(permission.id)}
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

        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to={`/roles/${role.id}`}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isAssigning}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAssigning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Assign Permissions
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

const AssignPermissionsToRole = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: role, isLoading, isError } = useGetRoleDetailQuery(id);
  const [assignPermissions, { isLoading: isAssigning }] =
    useAssignPermissionsToRoleMutation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !role) {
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
    <AssignPermissionsForm
      key={role.id}
      role={role}
      isAssigning={isAssigning}
      assignPermissions={assignPermissions}
      navigate={navigate}
    />
  );
};

export default AssignPermissionsToRole;