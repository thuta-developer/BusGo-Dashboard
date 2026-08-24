import { useParams, Link, useNavigate } from 'react-router'
import {
  ArrowLeft, BadgeDollarSign, Bus, Building2, CalendarClock, CalendarDays,
  Clock, Loader2, Pencil, Route as RouteIcon, Trash2,
} from 'lucide-react'
import { useDeleteTripMutation, useGetTripDetailQuery } from '../../../store/api/TripApi'
import toast from 'react-hot-toast'

const formatDateTime = (value) => {
  if (!value) return 'N/A'
  return new Date(value).toLocaleString('en-US', {
    timeZone: 'Asia/Yangon',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}
const formatDate = (value) => value ? new Date(value).toLocaleDateString() : 'N/A'
const formatTime = (value) => value ? value.slice(0, 5) : 'N/A'
const formatPrice = (value) => value === null || value === undefined || value === ''
  ? 'N/A'
  : `${Number(value).toLocaleString()} MMK`

const InfoCard = ({ label, value, icon: Icon }) => (
  <div className="bg-card border border-border rounded-xl p-4">
    <div className="flex items-center gap-2 mb-2">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-sm font-medium text-foreground break-words">{value}</div>
  </div>
)

const DetailRow = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-border py-3 last:border-b-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-medium text-foreground sm:text-right break-all">{value}</span>
  </div>
)

const TripDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: trip, isLoading, isError } = useGetTripDetailQuery(id)
  const [deleteTrip, { isLoading: isDeleting }] = useDeleteTripMutation()

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this trip?')) return
    try {
      await deleteTrip(id).unwrap()
      toast.success('Trip deleted successfully')
      navigate('/trips')
    } catch (error) {
      toast.error(error?.data?.detail || 'Failed to delete trip')
    }
  }

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>

  if (isError || !trip) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">!</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load trip</h2>
        <p className="text-sm text-muted-foreground mt-1">There was an error fetching the trip details.</p>
        <Link to="/trips" className="mt-4 inline-flex items-center gap-2 text-sm text-primary font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Trips
        </Link>
      </div>
    )
  }

  const isActive = Boolean(trip.is_active)
  const status = trip.status || (isActive ? 'ACTIVE' : 'INACTIVE')
  const routeName = `${trip.route_origin || 'Origin'} → ${trip.route_destination || 'Destination'}`

  return (
    <div className="space-y-6">
      <Link to="/trips" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Trips
      </Link>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 overflow-hidden">
            {trip.company_logo_url ? <img src={trip.company_logo_url} alt={trip.company_name || 'Bus company'} className="w-full h-full object-cover" /> : <Bus className="w-7 h-7" />}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-foreground truncate">{routeName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5 truncate">{trip.bus_number || 'Bus'} · {trip.company_name || 'Unknown company'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/trips/${trip.id}/edit`} className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
            <Pencil className="w-4 h-4" /> Edit
          </Link>
          <button onClick={handleDelete} disabled={isDeleting} className="inline-flex items-center gap-2 bg-card border border-border text-foreground rounded-lg px-4 py-2 text-sm font-medium hover:text-red-500 hover:border-red-500/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <div className={`flex items-center gap-3 rounded-xl border p-4 ${isActive ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
        <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <div><div className="text-sm font-medium text-foreground">{status}</div><div className="text-xs text-muted-foreground">{isActive ? 'This trip is active and available in the system.' : 'This trip is currently inactive.'}</div></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InfoCard label="Route" value={routeName} icon={RouteIcon} />
        <InfoCard label="Bus" value={trip.bus_number || 'N/A'} icon={Bus} />
        <InfoCard label="Bus Type" value={trip.bus_type || 'N/A'} icon={Bus} />
        <InfoCard label="Company" value={trip.company_name || 'N/A'} icon={Building2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3"><Clock className="w-4 h-4 text-muted-foreground" /><h2 className="text-base font-semibold text-foreground">Schedule</h2></div>
          <DetailRow label="Departure time" value={formatTime(trip.departure_time)} />
          <DetailRow label="Arrival time" value={formatTime(trip.arrival_time)} />
          <DetailRow label="Booking opens" value={formatDateTime(trip.booking_open_date)} />
          <DetailRow label="Booking closes" value={formatDateTime(trip.booking_close_date)} />
        </section>

        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3"><BadgeDollarSign className="w-4 h-4 text-muted-foreground" /><h2 className="text-base font-semibold text-foreground">Pricing</h2></div>
          <DetailRow label="Local price" value={formatPrice(trip.local_price)} />
          <DetailRow label="Foreigner price" value={formatPrice(trip.foreigner_price)} />
          <DetailRow label="Local festival price" value={formatPrice(trip.local_festival_price)} />
          <DetailRow label="Foreigner festival price" value={formatPrice(trip.foreigner_festival_price)} />
          {trip.price && <><DetailRow label="Current price type" value={trip.price.price_type || 'N/A'} /><DetailRow label="Final price" value={formatPrice(trip.price.final_price)} /></>}
        </section>

        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3"><CalendarDays className="w-4 h-4 text-muted-foreground" /><h2 className="text-base font-semibold text-foreground">Festival Window</h2></div>
          <DetailRow label="Festival starts" value={formatDateTime(trip.festival_start_date)} />
          <DetailRow label="Festival ends" value={formatDateTime(trip.festival_end_date)} />
        </section>

        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3"><CalendarClock className="w-4 h-4 text-muted-foreground" /><h2 className="text-base font-semibold text-foreground">Record Information</h2></div>
          <DetailRow label="Trip ID" value={trip.id || id} />
          <DetailRow label="Bus ID" value={trip.bus_id || 'N/A'} />
          <DetailRow label="Route ID" value={trip.route_id || 'N/A'} />
          <DetailRow label="Created at" value={formatDateTime(trip.created_at)} />
          <DetailRow label="Updated at" value={formatDateTime(trip.updated_at)} />
        </section>
      </div>
    </div>
  )
}

export default TripDetail