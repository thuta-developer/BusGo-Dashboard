import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  Building2,
  Mail,
  MapPin,
  Phone,
  Save,
  Link2,
  Loader2,
  ToggleLeft,
} from 'lucide-react'
import {
  useGetBusCompanyDetailQuery,
  useUpdateBusCompanyMutation,
} from '../../../store/api/BusCompanyApi'
import toast from 'react-hot-toast'

const BusCompanyEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: company, isLoading, isError } = useGetBusCompanyDetailQuery(id)
  const [updateBusCompany, { isLoading: isUpdating }] = useUpdateBusCompanyMutation()

  const [formData, setFormData] = useState({
    name: "",
    contact_phone: "",
    email: "",
    address: "",
    logo_url: "",
    is_active: true,
  })

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name || "",
        contact_phone: company.contact_phone || "",
        email: company.email || "",
        address: company.address || "",
        logo_url: company.logo_url || "",
        is_active: company.is_active ?? true,
      })
    }
  }, [company])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error("Bus company name is required")
      return
    }
    if (!formData.contact_phone.trim()) {
      toast.error("Contact phone is required")
      return
    }
    if (!formData.email.trim()) {
      toast.error("Email is required")
      return
    }

    try {
      const payload = {
        name: formData.name.trim(),
        contact_phone: formData.contact_phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        logo_url: formData.logo_url.trim(),
        is_active: formData.is_active,
      }
      await updateBusCompany({ id, ...payload }).unwrap()
      toast.success("Bus company updated successfully")
      navigate(`/bus-companies/${id}`)
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to update bus company")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isError || !company) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load bus company</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the bus company details.
        </p>
        <Link
          to="/bus-companies"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Bus Companies
        </Link>
      </div>
    )
  }

  const inputClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors"
  const labelClasses = "block text-sm font-medium text-foreground mb-1.5"

  return (
    <div className="max-w-4xl space-y-6">
      {/* Back button */}
      <Link
        to={`/bus-companies/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bus Company
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Bus Company</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update the details for this bus company
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Company Information</h2>
          </div>

          <div>
            <label className={labelClasses}>
              Company Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter company name"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Contact Phone <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                placeholder="Enter contact phone number"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Address</label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter company address"
                rows={3}
                className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors resize-y"
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Logo URL</label>
            <div className="relative">
              <Link2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="url"
                name="logo_url"
                value={formData.logo_url}
                onChange={handleChange}
                placeholder="Enter logo image URL"
                className={inputClasses}
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <ToggleLeft className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Status</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Control whether this bus company is active in the system
          </p>

          <label className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20 cursor-pointer transition-colors hover:border-primary/30">
            <div>
              <div className="text-sm font-medium text-foreground">Active Status</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {formData.is_active
                  ? "This bus company will be visible and available"
                  : "This bus company will be hidden and unavailable"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_active}
              onClick={() =>
                setFormData((prev) => ({ ...prev, is_active: !prev.is_active }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                formData.is_active ? "bg-primary" : "bg-border"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_active ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to={`/bus-companies/${id}`}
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
                Updating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Update Bus Company
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default BusCompanyEdit