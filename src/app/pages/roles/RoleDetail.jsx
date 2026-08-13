import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Shield,
  KeyRound,
  Users,
  CalendarClock,
  Info,
  Activity,
} from "lucide-react";
import { useGetRoleDetailQuery, useDeleteRoleMutation } from "../../../store/api/roleandPermissionApi";
import toast from "react-hot-toast";

const RoleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: role, isLoading, isError } = useGetRoleDetailQuery(id);
  const [deleteRole] = useDeleteRoleMutation();

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    try {
      await deleteRole(id).unwrap();
      toast.success("Role deleted successfully");
      navigate("/roles");
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete role");
    }
  };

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
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the role details.
        </p>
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

  const permissions = role.permissions || [];
  const infoItems = [
    { label: "Role Code", value: role.code || "N/A", icon: Shield },
    { label: "Permissions", value: `${permissions.length} permissions`, icon: KeyRound },
    { label: "Users", value: `${role.user_count ?? 0} users`, icon: Users },
    {
      label: "Created",
      value: role.created_at ? new Date(role.created_at).toLocaleDateString() : "N/A",
      icon: CalendarClock,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to="/roles"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Roles
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{role.name || "Unnamed Role"}</h1>
            {role.code && (
              <p className="text-sm text-muted-foreground mt-0.5 font-mono">{role.code}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/roles/${role.id}/edit`}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-2 bg-card border border-border text-foreground rounded-lg px-4 py-2 text-sm font-medium hover:text-red-500 hover:border-red-500/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Description */}
      {role.description && (
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Description</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{role.description}</p>
        </div>
      )}

      {/* Info grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {infoItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </span>
              </div>
              <div className="text-sm font-medium text-foreground truncate">{item.value}</div>
            </div>
          );
        })}
      </div>

      {/* Permissions */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Permissions</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              {permissions.length} permissions
            </span>
            <Link
              to={`/roles/${role.id}/permissions`}
              className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Assign Permissions
            </Link>
          </div>
        </div>

        {permissions.length === 0 ? (
          <div className="flex items-center justify-center py-10">
            <div className="text-center">
              <KeyRound className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No permissions assigned to this role</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {permissions.map((permission) => (
              <div
                key={permission.id}
                className="flex items-start gap-3 p-3 rounded-xl border border-border bg-secondary/20"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleDetail;