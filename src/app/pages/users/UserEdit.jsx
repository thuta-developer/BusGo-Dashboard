import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Save,
  User,
  Mail,
  Phone,
  Shield,
  Building2,
  Loader2,
} from "lucide-react";
import { useGetUserDetailQuery, useUpdateUserMutation } from "../../../store/api/userApi";
import toast from "react-hot-toast";

function UserEditForm({ user, isUpdating, updateUser, navigate }) {
  const [formData, setFormData] = useState({
    full_name: user.full_name || "",
    username: user.username || "",
    email: user.email || "",
    phone_number: user.phone_number || "",
    address: user.address || "",
    role: user.role || "User",
    account_type: user.account_type || "",
    is_active: user.is_active ?? true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUser({ id: user.id, ...formData }).unwrap();
      toast.success("User updated successfully");
      navigate(`/users/${user.id}`);
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to update user");
    }
  };

  const inputClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors";
  const labelClasses = "block text-sm font-medium text-foreground mb-1.5";

  return (
    <div className="max-w-2xl space-y-6">
      {/* Back button */}
      <Link
        to={`/users/${user.id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to User Details
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit User</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update user information and settings
        </p>
      </div>

      {/* Form card */}
      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-5">
        {/* Basic Information */}
        <div>
          <h2 className="text-base font-semibold text-foreground mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className={inputClasses}
                />
              </div>
            </div>
            <div>
              <label className={labelClasses}>Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  className={inputClasses}
                />
              </div>
            </div>
            <div>
              <label className={labelClasses}>Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className={inputClasses}
                />
              </div>
            </div>

          </div>
        </div>

        {/* Role & Settings */}
        <div className="pt-5 border-t border-border">
          <h2 className="text-base font-semibold text-foreground mb-4">Role & Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Role</label>
              <div className="relative">
                <Shield className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors appearance-none"
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Account Type</label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <select
                  name="account_type"
                  value={formData.account_type}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors appearance-none"
                >
                  <option value="">Select account type</option>
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border bg-background accent-primary"
                />
                <div>
                  <div className="text-sm font-medium text-foreground">Active Account</div>
                  <div className="text-xs text-muted-foreground">
                    User can log in and access the system when active
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-5 border-t border-border">
          <Link
            to={`/users/${user.id}`}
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

const UserEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user, isLoading } = useGetUserDetailQuery(id);
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load user</h2>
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

  return (
    <UserEditForm
      key={user.id}
      user={user}
      isUpdating={isUpdating}
      updateUser={updateUser}
      navigate={navigate}
    />
  );
};

export default UserEdit;