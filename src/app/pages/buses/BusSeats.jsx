import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  Armchair,
  Loader2,
  Bus,
  Grid,
  RotateCcw,
  Sparkles,
  DoorOpen,
  Bed,
} from 'lucide-react'
import {
  useGetBusDetailQuery,
  useBusSeatListQuery,
  useGenerateSeatMutation,
} from '../../../store/api/BusApi'
import toast from 'react-hot-toast'

const BusSeats = () => {
  const { id } = useParams()
  const { data: bus, isLoading: isLoadingBus } = useGetBusDetailQuery(id)
  const {
    data: seatsData,
    isLoading: isLoadingSeats,
    isError: isSeatsError,
  } = useBusSeatListQuery(id)
  const [generateSeat, { isLoading: isGenerating }] = useGenerateSeatMutation()

  const seats = seatsData?.items ?? seatsData ?? []
  const [generateForm, setGenerateForm] = useState({
    layout_type: "2:2",
    total_seats: "",
  })

  useEffect(() => {
    if (bus?.total_seats) {
      setGenerateForm((prev) => ({
        ...prev,
        total_seats: prev.total_seats || Number(bus.total_seats),
      }))
    }
  }, [bus])

  const handleChange = (e) => {
    const { name, value } = e.target
    setGenerateForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleGenerate = async (e) => {
    e.preventDefault()

    const totalSeats = Number(generateForm.total_seats)

    if (!generateForm.layout_type) {
      toast.error("Please select a layout type")
      return
    }
    if (!totalSeats || totalSeats <= 0) {
      toast.error("Total seats must be greater than 0")
      return
    }

    try {
      await generateSeat({
        id,
        layout_type: generateForm.layout_type,
        total_seats: totalSeats,
      }).unwrap()
      toast.success("Seats generated successfully")
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to generate seats")
    }
  }

  const inputClasses =
    "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-colors"
  const labelClasses = "block text-sm font-medium text-foreground mb-1.5"

  if (isLoadingBus) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!bus) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load bus</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the bus details.
        </p>
        <Link
          to="/buses"
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Buses
        </Link>
      </div>
    )
  }

  const availableCount = seats.filter((seat) => seat.status === "available").length
  const bookedCount = seats.filter((seat) => seat.status === "booked").length

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to={`/buses/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bus Details
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 overflow-hidden">
            {bus.bus_image_url ? (
              <img
                src={bus.bus_image_url}
                alt={`${bus.name} bus`}
                className="w-full h-full object-cover"
              />
            ) : (
              <Bus className="w-7 h-7" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {bus.name || "Bus"} - Seats
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {bus.bus_number || `Bus #${bus.id || "n/a"}`} · {bus.bus_type || "N/A"} ·{" "}
              {bus.total_seats ?? "N/A"} total seats
            </p>
          </div>
        </div>
      </div>

      {/* Seat Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Armchair className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Total Seats
            </span>
          </div>
          <div className="text-2xl font-bold text-foreground">
            {seats.length > 0 ? seats.length : "—"}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Available Seats
            </span>
          </div>
          <div className="text-2xl font-bold text-emerald-500">{availableCount}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Grid className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Seats Status
            </span>
          </div>
          <div className="text-sm text-foreground font-medium">
            {seats.length > 0
              ? `${bookedCount} booked · ${availableCount} available`
              : "No seats generated yet"}
          </div>
        </div>
      </div>

      {/* Generate Seats */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">Generate Seats</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-5">
          Generate the seat layout for this bus by selecting a layout type and total seats.
        </p>

        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row items-end gap-4">
          <div className="flex-1 w-full sm:max-w-56">
            <label className={labelClasses}>Layout Type</label>
            <div className="relative">
              <Grid className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <select
                name="layout_type"
                value={generateForm.layout_type}
                onChange={handleChange}
                className={inputClasses}
              >
                <option value="1:1">1 : 1</option>
                <option value="1:2">1 : 2</option>
                <option value="2:1">2 : 1</option>
                <option value="2:2">2 : 2</option>
                <option value="2:3">2 : 3</option>
                <option value="3:2">3 : 2</option>
              </select>
            </div>
          </div>

          <div className="flex-1 w-full sm:w-56">
            <label className={labelClasses}>Total Seats</label>
            <div className="relative">
              <Armchair className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="number"
                name="total_seats"
                value={generateForm.total_seats}
                onChange={handleChange}
                placeholder="e.g. 32"
                min="1"
                className={inputClasses}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Seats
              </>
            )}
          </button>
        </form>
      </div>

      {/* Seat Layout Section */}
      <SeatLayoutSection
        isLoading={isLoadingSeats}
        isError={isSeatsError}
        seats={seats}
      />

      {/* Seat List Table */}
      <SeatListTable isLoading={isLoadingSeats} seats={seats} />
    </div>
  )
}

const SeatLayoutSection = ({ isLoading, isError, seats }) => (
  <div className="bg-card border border-border rounded-xl p-6">
    <div className="flex items-center gap-2 mb-1">
      <Armchair className="w-4 h-4 text-muted-foreground" />
      <h2 className="text-base font-semibold text-foreground">Seat Layout</h2>
    </div>
    <p className="text-sm text-muted-foreground mb-5">
      Visual representation of all seats assigned to this bus.
    </p>

    {isLoading ? (
      <div className="flex items-center justify-center h-32">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    ) : isError ? (
      <div className="flex flex-col items-center justify-center h-32 text-center">
        <div className="text-red-500 text-3xl mb-3">⚠</div>
        <p className="text-sm text-muted-foreground">
          There was an error loading the seat list.
        </p>
      </div>
    ) : seats.length === 0 ? (
      <div className="flex flex-col items-center justify-center h-40 text-center">
        <div className="w-14 h-14 rounded-2xl bg-secondary/30 text-muted-foreground flex items-center justify-center mb-3">
          <RotateCcw className="w-6 h-6" />
        </div>
        <p className="text-sm font-medium text-foreground">No seats generated yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Use the form above to generate seats for this bus.
        </p>
      </div>
    ) : (
      <>
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mb-5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-red-500" />
            Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-primary/30" />
            Other
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5">
            <DoorOpen className="w-4 h-4" />
            Front
          </span>
        </div>

        {/* Seat Grid */}
        <div className="flex flex-col items-center">
          {/* Bus front indicator */}
          <div className="flex items-center justify-center gap-2 mb-4 px-6 py-2 rounded-lg bg-primary/10 border border-primary/20">
            <Bus className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-primary">Driver</span>
          </div>

          {/* Door separator */}
          <div className="w-full max-w-md border-t-2 border-dashed border-border mb-4" />

          <div className="flex flex-col gap-2 w-full max-w-md">
            {groupSeatsByRow(seats).map((row) => (
              <div
                key={row.key}
                className="flex items-center w-full px-3 py-2 rounded-lg bg-secondary/30"
              >
                <div className="flex items-center gap-1.5 w-14 shrink-0 text-xs font-semibold text-muted-foreground">
                  <Armchair className="w-3.5 h-3.5" />
                  Row {row.row}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 flex-1 px-2">
                  {row.seats.map((seat) => (
                    <div
                      key={seat.id}
                      title={`${seat.seat_label || seat.seat_number || seat.row}${seat.col ?? ""} — ${seat.status || "N/A"}`}
                      className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-medium border transition-colors ${
                        seatStatusClasses(seat.status)
                      }`}
                    >
                      {seat.seat_label ?? seat.seat_number ?? "?"}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )}
  </div>
)

const SeatListTable = ({ isLoading, seats }) => (
  <div className="bg-card border border-border rounded-xl overflow-hidden">
    <div className="px-6 py-4 border-b border-border">
      <h2 className="text-base font-semibold text-foreground">Seat List</h2>
      <p className="text-sm text-muted-foreground mt-0.5">
        All seats registered for this bus.
      </p>
    </div>

    {isLoading ? (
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
                Status
              </th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Row
              </th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Floor
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {seats.map((seat) => (
              <tr key={seat.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <Armchair className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {seat.seat_label ?? seat.seat_number ?? `Seat #${seat.id}`}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                      seat.status === "available"
                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                        : seat.status === "booked"
                        ? "bg-red-500/10 text-red-500 border-red-500/20"
                        : "bg-primary/10 text-primary border-primary/20"
                    }`}
                  >
                    {seat.status || "N/A"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-sm text-muted-foreground">{seat.row ?? "N/A"}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Bed className="w-4 h-4" />
                    {seat.floor_type === "upper" ? "Upper" : seat.floor_type === "lower" ? "Lower" : "Standard"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)

// Group seats by row for the visual layout
const groupSeatsByRow = (seats) => {
  const groups = []
  const map = new Map()

  for (const seat of seats) {
    const key = seat.row ?? seat.floor_type ?? "main"
    if (!map.has(key)) {
      map.set(key, [])
      groups.push({ key, row: key })
    }
    map.get(key).push(seat)
  }

  return groups.map((group) => ({
    ...group,
    seats: map.get(group.key),
  }))
}

const seatStatusClasses = (status) => {
  switch (status) {
    case "available":
      return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/25"
    case "booked":
      return "bg-red-500/15 text-red-500 border-red-500/30 cursor-not-allowed opacity-60"
    default:
      return "bg-primary/15 text-primary border-primary/30 hover:bg-primary/25"
  }
}

export default BusSeats