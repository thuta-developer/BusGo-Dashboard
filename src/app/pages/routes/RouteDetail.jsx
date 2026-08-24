import React from 'react'
import { useParams, Link, useNavigate } from 'react-router'
import {
  ArrowLeft, MapPin, Flag, Map, Clock, Pencil, Trash2, Loader2,
  CalendarClock, ToggleLeft, Route as RouteIcon,
} from 'lucide-react'
import {
  useGetRouteDetailQuery,
  useDeleteRouteMutation,
} from '../../../store/api/RouteApi'
import toast from 'react-hot-toast'

const RouteDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: route, isLoading, isError } = useGetRouteDetailQuery(id)
  const [deleteRoute, { isLoading: isDeleting }] = useDeleteRouteMutation()

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this route?")) return
    try {
      await deleteRoute(id).unwrap()
      toast.success("Route deleted successfully")
      navigate("/routes")
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete route")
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

  const infoItems = [
    { label: "Origin", value: route.origin || "N/A", icon: MapPin },
    { label: "Destination", value: route.destination || "N/A", icon: Flag },
    { label: "Distance", value: route.distance_km ? `${route.distance_km} km` : "N/A", icon: Map },
    {
      label: "Estimated Hours",
      value: route.estimated_hours ? `${route.estimated_hours} hrs` : "N/A",
      icon: Clock,
    },
    { label: "Status", value: route.is_active ? "Active" : "Inactive", icon: ToggleLeft },
    {
      label: "Created At",
      value: route.created_at ? new Date(route.created_at).toLocaleDateString() : "N/A",
      icon: CalendarClock,
    },
  ]

  return (
    <div className="space-y-6">
      <Link
        to="/routes"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Routes
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 overflow-hidden">
            <RouteIcon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {route.origin || "Route"} → {route.destination || ""}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Route #{route.id || "n/a"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/routes/${route.id}/edit`}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 bg-card border border-border text-foreground rounded-lg px-4 py-2 text-sm font-medium hover:text-red-500 hover:border-red-500/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Delete
              </>
            )}
          </button>
        </div>
      </div>

      <div
        className={`flex items-center gap-3 rounded-xl border p-4 ${
          route.is_active
            ? "bg-emerald-500/5 border-emerald-500/20"
            : "bg-red-500/5 border-red-500/20"
        }`}
      >
        <div
          className={`w-2.5 h-2.5 rounded-full ${
            route.is_active ? "bg-emerald-500" : "bg-red-500"
          }`}
        />
        <div>
          <div className="text-sm font-medium text-foreground">
            {route.is_active ? "Active Route" : "Inactive Route"}
          </div>
          <div className="text-xs text-muted-foreground">
            {route.is_active
              ? "This route is visible and available in the system."
              : "This route is hidden and unavailable in the system."}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {infoItems.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </span>
              </div>
              <div className="text-sm font-medium text-foreground truncate" title={item.value}>
                {item.value}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RouteDetail
