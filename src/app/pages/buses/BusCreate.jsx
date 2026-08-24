import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowLeft,
  Bus,
  Building2,
  Save,
  Loader2,
  ToggleLeft,
  Armchair,
  Hash,
  Cog,
  ListChecks,
  Image as ImageIcon,
} from 'lucide-react'
import { useCreateBusMutation } from '../../../store/api/BusApi'
import { useGetBusCompaniesQuery } from '../../../store/api/BusCompanyApi'
import toast from 'react-hot-toast'

const BusCreate = () => {
  const navigate = useNavigate()
  const [createBus, { isLoading: isCreating }] = useCreateBusMutation()
  const { data: companiesData, isLoading: isLoadingCompanies } = useGetBusCompaniesQuery({ page: 1, search: "" })

  const companies = companiesData?.items ?? []

  const [formData, setFormData] = useState({
    company_id: "",
    name: "",
    bus_number: "",
    total_seats: "",
    bus_type: "VIP",
    bus_image_url: "",
    features: "",
    is_active: true,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.company_id) {
      toast.error("Please select a company")
      return
    }
    if (!formData.name.trim()) {
      toast.error("Bus name is required")
      return
    }
    if (!formData.bus_number.trim()) {
      toast.error("Bus number is required")
      return
    }
    if (!formData.total_seats || Number(formData.total_seats) <= 0) {
      toast.error("Total seats must be greater than 0")
      return
    }

    try {
      let features = null
      if (formData.features.trim()) {
        features = formData.features
          .split(",")
          .map((f) => f.trim())
          .filter((f) => f.length > 0)
      }

      const payload = {
        company_id: formData.company_id,
        name: formData.name.trim(),
        bus_number: formData.bus_number.trim(),
        total_seats: Number(formData.total_seats),
        bus_type: formData.bus_type,
        bus_image_url: formData.bus_image_url.trim(),
        features,
        is_active: formData.is_active,
      }
      await createBus(payload).unwrap()
      toast.success("Bus created successfully")
      navigate("/buses")
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to create bus")
    }
  }

  const inputClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors"
  const selectClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors appearance-none"
  const labelClasses = "block text-sm font-medium text-foreground mb-1.5"

  return (
    <div className="max-w-4xl space-y-6">
      {/* Back button */}
      <Link
        to="/buses"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Buses
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Create Bus</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Register a new bus in the system
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bus Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Bus className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Bus Information</h2>
          </div>

          <div>
            <label className={labelClasses}>
              Company <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <select
                name="company_id"
                value={formData.company_id}
                onChange={handleChange}
                className={`${selectClasses} ${formData.company_id ? "text-foreground" : "text-muted-foreground"}`}
              >
                <option value="" disabled>
                  {isLoadingCompanies ? "Loading companies..." : "Select a bus company"}
                </option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id} className="text-foreground">
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Bus Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Bus className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter bus name"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Bus Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Hash className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="bus_number"
                value={formData.bus_number}
                onChange={handleChange}
                placeholder="Enter bus number (e.g. Bus-6836)"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Total Seats <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Armchair className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="total_seats"
                  value={formData.total_seats}
                  onChange={handleChange}
                  placeholder="Enter total seats"
                  min="1"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Bus Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Cog className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <select
                  name="bus_type"
                  value={formData.bus_type}
                  onChange={handleChange}
                  className={selectClasses}
                >
                  <option value="VIP">VIP</option>
                  <option value="Standard">Standard</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Bus Image URL
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="url"
                name="bus_image_url"
                value={formData.bus_image_url}
                onChange={handleChange}
                placeholder="Enter bus image URL (e.g. https://...)"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>
              Features
            </label>
            <div className="relative">
              <ListChecks className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="features"
                value={formData.features}
                onChange={handleChange}
                placeholder="Enter features separated by commas (e.g. Wifi, Water, USB Charger)"
                className={inputClasses}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              Enter features separated by commas. Example: Wifi, Water, USB Charger
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <ToggleLeft className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Status</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Control whether this bus is active in the system
          </p>

          <label className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20 cursor-pointer transition-colors hover:border-primary/30">
            <div>
              <div className="text-sm font-medium text-foreground">Active Status</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {formData.is_active
                  ? "This bus will be visible and available"
                  : "This bus will be hidden and unavailable"}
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
            to="/buses"
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Create Bus
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default BusCreate