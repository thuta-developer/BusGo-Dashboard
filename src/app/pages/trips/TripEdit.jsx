import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  Banknote,
  Bus,
  CalendarDays,
  Clock,
  Flag,
  Loader2,
  MapPin,
  Save,
  Tag,
  Route as RouteIcon,
  ToggleLeft,
} from 'lucide-react'
import {
  useGetTripDetailQuery,
  useUpdateTripMutation,
} from '../../../store/api/TripApi'
import { useGetBusesQuery } from '../../../store/api/BusApi'
import { useGetRoutesQuery } from '../../../store/api/RouteApi'
import toast from 'react-hot-toast'

// Helper functions for date/time conversion
const toDateTimeInput = (value) =>
  value ? new Date(value).toISOString().slice(0, 16) : ''

const toTimeInput = (value) => (value ? value.slice(0, 5) : '')

const toApiDate = (value) => (value ? `${value}:00Z` : null)

const TRIP_STATUSES = [
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const getFormData = (trip) => ({
  bus_id: trip.bus_id || '',
  route_id: trip.route_id || '',
  departure_time: toTimeInput(trip.departure_time),
  arrival_time: toTimeInput(trip.arrival_time),
  local_price: trip.local_price?.toString() || '',
  foreigner_price: trip.foreigner_price?.toString() || '',
  local_festival_price: trip.local_festival_price?.toString() || '',
  foreigner_festival_price: trip.foreigner_festival_price?.toString() || '',
  booking_open_date: toDateTimeInput(trip.booking_open_date),
  booking_close_date: toDateTimeInput(trip.booking_close_date),
  festival_start_date: toDateTimeInput(trip.festival_start_date),
  festival_end_date: toDateTimeInput(trip.festival_end_date),
  is_active: trip.is_active,
  status: trip.status || 'SCHEDULED',
})

const TripEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: trip, isLoading, isError } = useGetTripDetailQuery(id)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isError || !trip) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <h2 className="text-lg font-semibold text-foreground">Failed to load trip</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the trip details.
        </p>
        <Link
          to="/trips"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Trips
        </Link>
      </div>
    )
  }

  return <TripEditForm key={trip.id} id={id} trip={trip} navigate={navigate} />
}

const TripEditForm = ({ id, trip, navigate }) => {
  const [updateTrip, { isLoading: isUpdating }] = useUpdateTripMutation()
  const { data: busesData, isLoading: isLoadingBuses } = useGetBusesQuery({
    page: 1,
    search: '',
  })
  const { data: routesData, isLoading: isLoadingRoutes } = useGetRoutesQuery({
    page: 1,
    search: '',
  })

  const [formData, setFormData] = useState(() => getFormData(trip))

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    // Form Validations
    if (!formData.bus_id) return toast.error('Please select a bus')
    if (!formData.route_id) return toast.error('Please select a route')
    if (!formData.departure_time || !formData.arrival_time)
      return toast.error('Both times are required')

    // 🌟 departure နဲ့ arrival အတိအကျ တူနေရင်ပဲ တားပါတော့မည် (Overnight trips ကို ခွင့်ပြုပေးသည်)
    if (formData.arrival_time === formData.departure_time)
      return toast.error('Arrival time cannot be identical to departure time')

    if (!formData.local_price || Number(formData.local_price) <= 0)
      return toast.error('Local price must be greater than 0')
    if (!formData.foreigner_price || Number(formData.foreigner_price) <= 0)
      return toast.error('Foreigner price must be greater than 0')
    if (!formData.booking_open_date || !formData.booking_close_date)
      return toast.error('Booking dates are required')
    if (formData.booking_close_date <= formData.booking_open_date)
      return toast.error('Booking close date must be after booking open date')

    if (
      (formData.festival_start_date && !formData.festival_end_date) ||
      (!formData.festival_start_date && formData.festival_end_date)
    )
      return toast.error('Both festival dates are required')

    if (
      formData.festival_start_date &&
      formData.festival_end_date &&
      formData.festival_end_date <= formData.festival_start_date
    )
      return toast.error('Festival end date must be after start date')

    const payload = {
      bus_id: formData.bus_id,
      route_id: formData.route_id,
      departure_time: `${formData.departure_time}:00`,
      arrival_time: `${formData.arrival_time}:00`,
      local_price: Number(formData.local_price),
      foreigner_price: Number(formData.foreigner_price),
      local_festival_price:
        formData.local_festival_price === ''
          ? null
          : Number(formData.local_festival_price),
      foreigner_festival_price:
        formData.foreigner_festival_price === ''
          ? null
          : Number(formData.foreigner_festival_price),
      booking_open_date: toApiDate(formData.booking_open_date),
      booking_close_date: toApiDate(formData.booking_close_date),
      festival_start_date: toApiDate(formData.festival_start_date),
      festival_end_date: toApiDate(formData.festival_end_date),
      status: formData.status,
      is_active: formData.is_active,
    }

    try {
      await updateTrip({ id, ...payload }).unwrap()
      toast.success('Trip updated successfully')
      navigate(`/trips/${id}`)
    } catch (error) {
      toast.error(error?.data?.detail || 'Failed to update trip')
    }
  }

  const buses = busesData?.items ?? []
  const routes = routesData?.items ?? []

  const inputClasses =
    'w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors'
  const selectClasses = `${inputClasses} appearance-none`
  const labelClasses = 'block text-sm font-medium text-foreground mb-1.5'

  const priceFields = [
    ['local_price', 'Local Price (MMK)', 'number', 'Enter local price', Banknote],
    ['foreigner_price', 'Foreigner Price (MMK)', 'number', 'Enter foreigner price', Banknote],
    ['local_festival_price', 'Local Festival Price (MMK)', 'number', 'Optional festival price', Tag],
    ['foreigner_festival_price', 'Foreigner Festival Price (MMK)', 'number', 'Optional festival price', Tag],
  ]

  const dateFields = [
    ['booking_open_date', 'Booking Opens', true],
    ['booking_close_date', 'Booking Closes', true],
    ['festival_start_date', 'Festival Starts', false],
    ['festival_end_date', 'Festival Ends', false],
  ]

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to={`/trips/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Trip
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Trip</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update the details for this trip
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Trip Basic Information */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <RouteIcon className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">
              Trip Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Bus Select */}
            <div>
              <label className={labelClasses}>
                Bus <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Bus className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <select
                  name="bus_id"
                  value={formData.bus_id}
                  onChange={handleChange}
                  className={`${selectClasses} text-foreground`}
                >
                  <option value="" disabled>
                    {isLoadingBuses ? 'Loading buses...' : 'Select a bus'}
                  </option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.bus_number || bus.name || 'Untitled bus'} (
                      {bus.bus_type || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Route Select */}
            <div>
              <label className={labelClasses}>
                Route <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <select
                  name="route_id"
                  value={formData.route_id}
                  onChange={handleChange}
                  className={`${selectClasses} text-foreground`}
                >
                  <option value="" disabled>
                    {isLoadingRoutes ? 'Loading routes...' : 'Select a route'}
                  </option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.origin || 'N/A'} → {route.destination || 'N/A'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Departure & Arrival Time Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {['departure_time', 'arrival_time'].map((name) => (
              <div key={name}>
                <label className={labelClasses}>
                  {name === 'departure_time' ? 'Departure Time' : 'Arrival Time'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="time"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Section */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Pricing</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {priceFields.map(([name, label, type, placeholder, Icon]) => (
              <div key={name}>
                <label className={labelClasses}>
                  {label}
                  {!name.includes('festival') && (
                    <span className="text-red-500"> *</span>
                  )}
                </label>
                <div className="relative">
                  <Icon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    min="0"
                    className={inputClasses}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Booking Window Section */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">
              Booking Window
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {dateFields.map(([name, label, required]) => (
              <div key={name}>
                <label className={labelClasses}>
                  {label}
                  {required && <span className="text-red-500"> *</span>}
                </label>
                <div className="relative">
                  <CalendarDays className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="datetime-local"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>
              </div>
            ))}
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

          <div>
            <label className={labelClasses}>
              Trip Status <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Flag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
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

          <label className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20 cursor-pointer transition-colors hover:border-primary/30">
            <div>
              <div className="text-sm font-medium text-foreground">Active Status</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {formData.is_active
                  ? "This trip will be visible and available"
                  : "This trip will be hidden and unavailable"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_active}
              onClick={() =>
                setFormData((prev) => ({ ...prev, is_active: !prev.is_active }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${formData.is_active ? "bg-primary" : "bg-border"
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${formData.is_active ? "translate-x-6" : "translate-x-1"
                  }`}
              />
            </button>
          </label>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Link
            to={`/trips/${id}`}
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
                Update Trip
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TripEdit