import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft, MapPin, Flag, Map, Clock, Save, Loader2, ToggleLeft,
} from 'lucide-react'
import {
  useGetRouteDetailQuery,
  useUpdateRouteMutation,
} from '../../../store/api/RouteApi'
import toast from 'react-hot-toast'

const RouteEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: route, isLoading, isError } = useGetRouteDetailQuery(id)
  const [updateRoute, { isLoading: isUpdating }] = useUpdateRouteMutation()

  const [formData, setFormData] = useState({
    origin: "",
    destination: "",
    distance_km: "",
    estimated_hours: "",
    is_active: true,
  })

  useEffect(() => {
    if (route) {
      setFormData({
        origin: route.origin || "",
        destination: route.destination || "",
        distance_km: route.distance_km?.toString() ?? "",
        estimated_hours: route.estimated_hours?.toString() ?? "",
        is_active: route.is_active ?? true,
      })
    }
  }, [route])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.origin.trim()) {
      toast.error("Origin city is required")
      return
    }
    if (!formData.destination.trim()) {
      toast.error("Destination city is required")
      return
    }
    if (formData.origin.trim() === formData.destination.trim()) {
      toast.error("Origin and destination cannot be the same")
      return
    }
    if (!formData.distance_km || Number(formData.distance_km) <= 0) {
      toast.error("Distance must be greater than 0")
      return
    }
    if (!formData.estimated_hours || Number(formData.estimated_hours) <= 0) {
      toast.error("Estimated hours must be greater than 0")
      return
    }

    try {
      const payload = {
        origin: formData.origin.trim(),
        destination: formData.destination.trim(),
        distance_km: Number(formData.distance_km),
        estimated_hours: Number(formData.estimated_hours),
        is_active: formData.is_active,
      }
      await updateRoute({ id, ...payload }).unwrap()
      toast.success("Route updated successfully")
      navigate(`/routes/${id}`)
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to update route")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isError || !route) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load route</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the route details.
        </p>
        <Link
          to="/routes"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Routes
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
        to={`/routes/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Route
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Route</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update the details for this route
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Route Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Map className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Route Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Origin <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleChange}
                  placeholder="Enter origin city"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Destination <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Flag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  placeholder="Enter destination city"
                  className={inputClasses}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Distance (km) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Map className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="distance_km"
                  value={formData.distance_km}
                  onChange={handleChange}
                  placeholder="Enter distance in km"
                  min="0"
                  step="0.1"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Estimated Hours <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="estimated_hours"
                  value={formData.estimated_hours}
                  onChange={handleChange}
                  placeholder="Enter estimated travel hours"
                  min="0"
                  step="0.5"
                  className={inputClasses}
                />
              </div>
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
            Control whether this route is active in the system
          </p>

          <label className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20 cursor-pointer transition-colors hover:border-primary/30">
            <div>
              <div className="text-sm font-medium text-foreground">Active Status</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {formData.is_active
                  ? "This route will be visible and available"
                  : "This route will be hidden and unavailable"}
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
            to={`/routes/${id}`}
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
                Update Route
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RouteEdit
