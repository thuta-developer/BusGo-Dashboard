import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  Armchair,
  CalendarDays,
  Check,
  Clock,
  Flag,
  Loader2,
  Lock,
  RefreshCw,
  Unlock,
  UserRound,
} from 'lucide-react'
import {
  useGetTripDetailQuery,
  useTripSeatListQuery,
  useTripSeatHoldMutation,
  useTripSeatReleaseMutation,
} from '../../../store/api/TripApi'
import toast from 'react-hot-toast'

const SEAT_STATUSES = {
  AVAILABLE: { label: 'Available', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  HELD: { label: 'Held', badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  BOOKED: { label: 'Booked', badge: 'bg-red-500/10 text-red-500 border-red-500/20' },
  CANCELLED: { label: 'Cancelled', badge: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
}

const seatStatusClasses = (status) => {
  switch (status) {
    case 'AVAILABLE':
      return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/25'
    case 'HELD':
      return 'bg-amber-500/15 text-amber-500 border-amber-500/30 hover:bg-amber-500/25'
    case 'BOOKED':
      return 'bg-red-500/15 text-red-500 border-red-500/30 cursor-not-allowed opacity-60'
    case 'CANCELLED':
      return 'bg-gray-500/15 text-gray-500 border-gray-500/30 cursor-not-allowed opacity-60'
    default:
      return 'bg-primary/15 text-primary border-primary/30 hover:bg-primary/25'
  }
}

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString() : 'N/A'

const formatPrice = (value) =>
  value === null || value === undefined || value === ''
    ? 'N/A'
    : `${Number(value).toLocaleString()} MMK`

const groupSeatsByRow = (seats) => {
  const groups = []
  const map = new Map()

  for (const seat of seats) {
    const key = seat.row_number ?? 'main'
    if (!map.has(key)) {
      map.set(key, [])
      groups.push({ row: key })
    }
    map.get(key).push(seat)
  }

  return groups.map((group) => ({
    ...group,
    seats: [...map.get(group.row)].sort(
      (a, b) => (a.column_number ?? 0) - (b.column_number ?? 0)
    ),
  }))
}

const TripSeat = () => {
  const { id } = useParams()
  const { data: trip, isLoading: isLoadingTrip, isError: isTripError } = useGetTripDetailQuery(id)

  const today = new Date().toISOString().slice(0, 10)
  const [travelDate, setTravelDate] = useState(today)
  const [statusFilter, setStatusFilter] = useState('')
  const [userTypeFilter, setUserTypeFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState([])

  const {
    data: seatsData,
    isLoading: isLoadingSeats,
    isError: isSeatsError,
    refetch,
  } = useTripSeatListQuery({
    id,
    travel_date: travelDate,
    status: statusFilter,
    user_type: userTypeFilter,
  })

  const [holdSeats, { isLoading: isHolding }] = useTripSeatHoldMutation()
  const [releaseSeats, { isLoading: isReleasing }] = useTripSeatReleaseMutation()

  const seats = seatsData?.data ?? seatsData?.items ?? seatsData ?? []
  const seatsById = new Map(seats.map((seat) => [seat.id, seat]))

  const availableCount = seats.filter((s) => s.status === 'AVAILABLE').length
  const heldCount = seats.filter((s) => s.status === 'HELD').length
  const bookedCount = seats.filter((s) => s.status === 'BOOKED').length
  const cancelledCount = seats.filter((s) => s.status === 'CANCELLED').length

  const toggleSeat = (seat) => {
    if (seat.status === 'BOOKED' || seat.status === 'CANCELLED') return
    setSelectedIds((prev) =>
      prev.includes(seat.id)
        ? prev.filter((x) => x !== seat.id)
        : [...prev, seat.id]
    )
  }

  const selectedAvailable = selectedIds.filter((sid) => seatsById.get(sid)?.status === 'AVAILABLE')
  const selectedHeld = selectedIds.filter((sid) => seatsById.get(sid)?.status === 'HELD')

  const handleHold = async () => {
    if (!selectedAvailable.length) {
      return toast.error('Select at least one available seat to hold')
    }
    try {
      await holdSeats({
        id,
        travel_date: travelDate,
        seat_ids: selectedAvailable,
      }).unwrap()
      toast.success('Seats held successfully')
      setSelectedIds([])
    } catch (error) {
      toast.error(error?.data?.detail || 'Failed to hold seats')
    }
  }

  const handleRelease = async () => {
    if (!selectedHeld.length) {
      return toast.error('Select at least one held seat to release')
    }
    try {
      await releaseSeats({
        id,
        travel_date: travelDate,
        seat_ids: selectedHeld,
      }).unwrap()
      toast.success('Seats released successfully')
      setSelectedIds([])
    } catch (error) {
      toast.error(error?.data?.detail || 'Failed to release seats')
    }
  }

  if (isLoadingTrip) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isTripError || !trip) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load trip</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the trip details.
        </p>
        <Link to="/trips" className="mt-4 inline-flex items-center gap-2 text-sm text-primary font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back to Trips
        </Link>
      </div>
    )
  }

  const routeName = `${trip.route_origin || 'Origin'} → ${trip.route_destination || 'Destination'}`
  const rows = groupSeatsByRow(seats)
return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to={`/trips/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Trip
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Armchair className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-foreground truncate">
              {routeName} — Seats
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {trip.bus_number || 'N/A'} · {trip.bus_type || 'N/A'} ·{' '}
              {trip.company_name || 'N/A'}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{formatDateTime(trip.departure_time)}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Travel Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <CalendarDays className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => {
                  setTravelDate(e.target.value)
                  setSelectedIds([])
                }}
                className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Status</label>
            <div className="relative">
              <Flag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 appearance-none"
              >
                <option value="">All Statuses</option>
                {Object.entries(SEAT_STATUSES).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">User Type</label>
            <div className="relative">
              <UserRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <select
                value={userTypeFilter}
                onChange={(e) => setUserTypeFilter(e.target.value)}
                className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 appearance-none"
              >
                <option value="">All User Types</option>
                <option value="local">Local</option>
                <option value="foreigner">Foreigner</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary border border-border rounded-lg hover:bg-secondary/30 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
        <div className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{selectedIds.length}</span> seat(s)
          selected for <span className="font-medium text-primary">{travelDate || '—'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRelease}
            disabled={isReleasing || selectedHeld.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-amber-500/30 text-amber-500 hover:bg-amber-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isReleasing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
            Release Seats
          </button>
          <button
            type="button"
            onClick={handleHold}
            disabled={isHolding || selectedAvailable.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isHolding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            Hold Seats
          </button>
        </div>
      </div>
{/* Seat Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Available</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{availableCount}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Held</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{heldCount}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Booked</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{bookedCount}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cancelled</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{cancelledCount}</div>
        </div>
      </div>

      {/* Seat Layout */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Armchair className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">Seat Layout</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Click any available or held seat to select it for hold or release.
        </p>

        {isLoadingSeats ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : isSeatsError ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <p className="text-sm text-muted-foreground">Failed to load seats</p>
          </div>
        ) : seats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <Armchair className="w-12 h-12 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">No seats found for this date</p>
          </div>
        ) : (
          <div className="space-y-5">
            {rows.map((group) => (
              <div key={group.row} className="flex items-center gap-4">
                <span className="w-16 text-xs font-medium text-muted-foreground">
                  Row {group.row}
                </span>
                <div className="flex flex-wrap gap-2">
                  {group.seats.map((seat) => {
                    const selected = selectedIds.includes(seat.id)
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        onClick={() => toggleSeat(seat)}
                        disabled={seat.status === 'BOOKED' || seat.status === 'CANCELLED'}
                        title={`Seat ${seat.seat_number ?? ''} — ${seat.status || 'N/A'}`}
                        className={`w-9 h-9 rounded-md flex items-center justify-center text-[11px] font-medium border transition-colors ${seatStatusClasses(seat.status)} ${selected ? 'ring-2 ring-primary' : ''}`}
                      >
                        {selected ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          seat.seat_number ?? '?'
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
{/* Seat List Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Seat List</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            All trip seats for {travelDate || '—'}.
          </p>
        </div>

        {isLoadingSeats ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : seats.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-muted-foreground">No seats available</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-175">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Seat
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Row / Column
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Position
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Hold Expires
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {seats.map((seat) => {
                  const status = seat.status || 'AVAILABLE'
                  const statusMeta = SEAT_STATUSES[status] || {
                    label: status,
                    badge: 'bg-secondary/10 text-muted-foreground border-border',
                  }
                  return (
                    <tr key={seat.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Armchair className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium text-foreground">
                            Seat {seat.seat_number ?? 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-sm text-muted-foreground">
                          Row {seat.row_number ?? 'N/A'} · Col {seat.column_number ?? 'N/A'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-sm text-muted-foreground">{seat.position || 'N/A'}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-sm text-muted-foreground">{formatPrice(seat.price)}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusMeta.badge}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-sm text-muted-foreground">
                          {seat.hold_expires_at ? formatDateTime(seat.hold_expires_at) : 'N/A'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default TripSeat
