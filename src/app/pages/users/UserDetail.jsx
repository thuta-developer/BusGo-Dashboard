import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Mail,
  Shield,
  CalendarClock,
  Phone,
  Pencil,
  Trash2,
  User,
  Activity,
  KeyRound,
  Building2,
} from "lucide-react";
import { useGetUserDetailQuery, useDeleteUserMutation } from "../../../store/api/userApi";
import toast from "react-hot-toast";

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user, isLoading, isError } = useGetUserDetailQuery(id);
  const [deleteUser] = useDeleteUserMutation();

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(id).unwrap();
      toast.success("User deleted successfully");
      navigate("/users");
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete user");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load user</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the user details.
        </p>
        <Link
          to="/users"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Users
        </Link>
      </div>
    );
  }

  const infoItems = [
    { label: "Full Name", value: user.full_name || "N/A", icon: User },
    { label: "Email", value: user.email || "N/A", icon: Mail },
    { label: "Phone", value: user.phone_number || "N/A", icon: Phone },
    { label: "Status", value: user.is_active ? "Active" : "Inactive", icon: Shield },
    { label: "Super User", value: user.is_superuser ? "Yes" : "No", icon: Building2 },
    { label: "Roles", value: user.roles?.map((role) => role.name).join(", ") || "N/A", icon: Shield },
    { label: "Date Joined", value: user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A", icon: CalendarClock },
    { label: "Last Login", value: user.last_login ? new Date(user.last_login).toLocaleString() : "N/A", icon: CalendarClock },
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to="/users"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Users
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center text-2xl font-bold shrink-0">
            {(user.full_name || user.email || "?").charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {user.full_name || "User"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">@{user.username || "n/a"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/users/${user.id}/edit`}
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

      {/* Status banner */}
      <div
        className={`flex items-center gap-3 rounded-xl border p-4 ${user.is_active
            ? "bg-emerald-500/5 border-emerald-500/20"
            : "bg-red-500/5 border-red-500/20"
          }`}
      >
        <div
          className={`w-2.5 h-2.5 rounded-full ${user.is_active ? "bg-emerald-500" : "bg-red-500"
            }`}
        />
        <div>
          <div className="text-sm font-medium text-foreground">
            {user.is_active ? "Active Account" : "Inactive Account"}
          </div>
          <div className="text-xs text-muted-foreground">
            {user.is_active
              ? "This account is active and can access the system."
              : "This account has been deactivated."}
          </div>
        </div>
      </div>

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

      {/* Roles & Permissions */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Roles & Permissions</h2>
          </div>
          <Link
            to={`/users/${user.id}/roles`}
            className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Assign Roles
          </Link>
        </div>

        <div className="space-y-4">
          {(user.roles || []).length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <KeyRound className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No roles assigned</p>
              </div>
            </div>
          ) : (
            user.roles.map((role) => (
              <div key={role.id} className="border border-border rounded-xl p-4 bg-secondary/20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{role.name || "Unnamed Role"}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {role.description || "No description provided"}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                    {role.permissions?.length || 0} permissions
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(role.permissions || []).length === 0 ? (
                    <span className="text-xs text-muted-foreground">No permissions</span>
                  ) : (
                    role.permissions.map((permission) => (
                      <span
                        key={permission.id}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-card border border-border text-foreground"
                      >
                        {permission.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetail;