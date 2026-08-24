import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowLeft,
  Bus,
  Route as RouteIcon,
  Clock,
  MapPin,
  Banknote,
  CalendarDays,
  Save,
  Loader2,
  Tag,
  Flag,
  ToggleLeft,
} from 'lucide-react'
import { useCreateTripMutation } from '../../../store/api/TripApi'
import { useGetBusesQuery } from '../../../store/api/BusApi'
import { useGetRoutesQuery } from '../../../store/api/RouteApi'
import toast from 'react-hot-toast'

const TRIP_STATUSES = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
]


// Input Format: YYYY-MM-DDTHH:mm -> API Format: YYYY-MM-DDTHH:mm:00+06:30
const toMyanmarApiDate = (value) => {
  if (!value) return null
  // စက္ကန့်မပါလျှင် စက္ကန့်နှင့် Myanmar Timezone Offset (+06:30) ပေါင်းထည့်မည်
  return `${value}:00+06:30`
}

const toDateTimeInput = (value) => {
  if (!value) return ''
  // YYYY-MM-DDTHH:mm ကိုပဲ ဖြတ်ယူမည်
  return value.slice(0, 16)
}

const TripCreate = () => {
  const navigate = useNavigate()
  const [createTrip, { isLoading: isCreating }] = useCreateTripMutation()

  const { data: busesData, isLoading: isLoadingBuses } = useGetBusesQuery({ page: 1, search: "", is_active: true })
  const { data: routesData, isLoading: isLoadingRoutes } = useGetRoutesQuery({ page: 1, search: "" })

  const buses = busesData?.items ?? []
  const routes = routesData?.items ?? []

  const [formData, setFormData] = useState({
    bus_id: "",
    route_id: "",
    departure_time: "",
    arrival_time: "",
    local_price: "",
    foreigner_price: "",
    local_festival_price: "",
    foreigner_festival_price: "",
    booking_open_date: "",
    booking_close_date: "",
    festival_start_date: "",
    festival_end_date: "",
    status: "SCHEDULED",
    is_active: true,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.bus_id) {
      toast.error("Please select a bus")
      return
    }
    if (!formData.route_id) {
      toast.error("Please select a route")
      return
    }
    if (!formData.departure_time) {
      toast.error("Departure time is required")
      return
    }
    if (!formData.arrival_time) {
      toast.error("Arrival time is required")
      return
    }
    if (!formData.local_price || Number(formData.local_price) <= 0) {
      toast.error("Local price must be greater than 0")
      return
    }
    if (!formData.foreigner_price || Number(formData.foreigner_price) <= 0) {
      toast.error("Foreigner price must be greater than 0")
      return
    }
    if (!formData.booking_open_date) {
      toast.error("Booking open date is required")
      return
    }
    if (!formData.booking_close_date) {
      toast.error("Booking close date is required")
      return
    }
    if (formData.booking_close_date <= formData.booking_open_date) {
      toast.error("Booking close date must be after booking open date")
      return
    }

    try {
      const payload = {
        bus_id: formData.bus_id,
        route_id: formData.route_id,
        departure_time: formData.departure_time.length === 5 ? `${formData.departure_time}:00` : formData.departure_time,
        arrival_time: formData.arrival_time.length === 5 ? `${formData.arrival_time}:00` : formData.arrival_time,
        local_price: Number(formData.local_price),
        foreigner_price: Number(formData.foreigner_price),
        local_festival_price:
          formData.local_festival_price !== "" ? Number(formData.local_festival_price) : null,
        foreigner_festival_price:
          formData.foreigner_festival_price !== ""
            ? Number(formData.foreigner_festival_price)
            : null,
        booking_open_date: toMyanmarApiDate(formData.booking_open_date),
        booking_close_date: toMyanmarApiDate(formData.booking_close_date),
        festival_start_date: toMyanmarApiDate(formData.festival_start_date),
        festival_end_date: toMyanmarApiDate(formData.festival_end_date),
        status: formData.status,
        is_active: formData.is_active,
      }

      await createTrip(payload).unwrap()
      toast.success("Trip created successfully")
      navigate("/trips")
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to create trip")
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
        to="/trips"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Trips
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Create Trip</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Register a new trip schedule in the system
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Trip Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <RouteIcon className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Trip Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Bus <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Bus className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <select
                  name="bus_id"
                  value={formData.bus_id}
                  onChange={handleChange}
                  className={`${selectClasses} ${formData.bus_id ? "text-foreground" : "text-muted-foreground"}`}
                >
                  <option value="" disabled>
                    {isLoadingBuses ? "Loading buses..." : "Select a bus"}
                  </option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id} className="text-foreground">
                      {bus.bus_number || bus.name || "Untitled bus"} ({bus.bus_type}) {" - "} {bus.company.name || "N/A"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Route <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <select
                  name="route_id"
                  value={formData.route_id}
                  onChange={handleChange}
                  className={`${selectClasses} ${formData.route_id ? "text-foreground" : "text-muted-foreground"}`}
                >
                  <option value="" disabled>
                    {isLoadingRoutes ? "Loading routes..." : "Select a route"}
                  </option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id} className="text-foreground">
                      {route.origin || "N/A"} → {route.destination || "N/A"}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Departure Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="time"
                  name="departure_time"
                  value={formData.departure_time}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Arrival Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="time"
                  name="arrival_time"
                  value={formData.arrival_time}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>
          </div>

        </div>
        {/* Pricing */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Banknote className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Pricing</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Local Price (MMK) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Banknote className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="local_price"
                  value={formData.local_price}
                  onChange={handleChange}
                  placeholder="Enter local price"
                  min="0"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Foreigner Price (MMK) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Banknote className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="foreigner_price"
                  value={formData.foreigner_price}
                  onChange={handleChange}
                  placeholder="Enter foreigner price"
                  min="0"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Local Festival Price (MMK)</label>
              <div className="relative">
                <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="local_festival_price"
                  value={formData.local_festival_price}
                  onChange={handleChange}
                  placeholder="Optional festival price"
                  min="0"
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Foreigner Festival Price (MMK)</label>
              <div className="relative">
                <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  name="foreigner_festival_price"
                  value={formData.foreigner_festival_price}
                  onChange={handleChange}
                  placeholder="Optional festival price"
                  min="0"
                  className={inputClasses}
                />
              </div>
            </div>
          </div>
        </div>
        {/* Booking Window */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Booking Window</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Define when bookings open and close for this trip, plus the optional festival pricing
            window.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Booking Opens <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="datetime-local"
                  name="booking_open_date"
                  value={formData.booking_open_date}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>
                Booking Closes <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="datetime-local"
                  name="booking_close_date"
                  value={formData.booking_close_date}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Festival Starts</label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="datetime-local"
                  name="festival_start_date"
                  value={formData.festival_start_date}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Festival Ends</label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="datetime-local"
                  name="festival_end_date"
                  value={formData.festival_end_date}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <ToggleLeft className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Status</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Set the trip status and control whether the trip is active in the system.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>
                Trip Status <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Flag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={`${selectClasses} text-foreground`}
                >
                  {TRIP_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClasses}>Active Status</label>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.is_active}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, is_active: !prev.is_active }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${formData.is_active ? "bg-primary" : "bg-border"}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${formData.is_active ? "translate-x-6" : "translate-x-1"}`}
                  />
                </button>
                <p className="text-xs text-muted-foreground">
                  {formData.is_active
                    ? "This trip will be visible and bookable"
                    : "This trip will be hidden and unavailable"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to="/trips"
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
                Create Trip
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TripCreate