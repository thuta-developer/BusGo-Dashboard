import React, { useState } from 'react'
import { useDeleteTripMutation, useGetTripsQuery } from '../../../store/api/TripApi';
import { useGetOriginListQuery, useGetDestinationListQuery } from '../../../store/api/RouteApi';
import toast from 'react-hot-toast';
import { Bus, CalendarDays, ChevronLeft, ChevronRight, Clock, Eye, Filter, MapPin, Flag, Pencil, Plus, Route as RouteIcon, Search, Trash2, User, LayoutGrid } from 'lucide-react';
import { Link } from "react-router";

const TripList = () => {
  // Draft filter state (what user is typing/selecting)
  const [search, setSearch] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [userType, setUserType] = useState("");
  const [includeBookableOnly, setIncludeBookableOnly] = useState(false);

  // Applied filters (what is actually sent to the API)
  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    origin: "",
    destination: "",
    travel_date: "",
    user_type: "",
    include_bookable_only: false,
  });
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError } = useGetTripsQuery({
    page,
    ...appliedFilters,
  });

  const [deleteTrip] = useDeleteTripMutation();

  const { data: originData, isLoading: isLoadingOrigins } = useGetOriginListQuery();
  const { data: destinationData, isLoading: isLoadingDestinations } = useGetDestinationListQuery();

  const origins = originData?.data ?? []
  const destinations = destinationData?.data ?? []

  const trips = data?.items ?? []
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? page;
  const pageSize = data?.size ?? 20;
  const totalPages = data?.total_pages ?? Math.max(Math.ceil(total / pageSize), 1);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
  };

  const handleApplyFilters = () => {
    setAppliedFilters({
      search,
      origin,
      destination,
      travel_date: travelDate,
      user_type: userType,
      include_bookable_only: includeBookableOnly,
    });
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      await deleteTrip(id).unwrap();
      toast.success("Trip deleted successfully");
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete trip");
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  const handleClearFilters = () => {
    setSearch("");
    setOrigin("");
    setDestination("");
    setTravelDate("");
    setUserType("");
    setIncludeBookableOnly(false);
    setAppliedFilters({
      search: "",
      origin: "",
      destination: "",
      travel_date: "",
      user_type: "",
      include_bookable_only: false,
    });
    setPage(1);
  };

  const hasActiveFilters = appliedFilters.search || appliedFilters.origin || appliedFilters.destination || appliedFilters.travel_date || appliedFilters.user_type || appliedFilters.include_bookable_only;

  const formatTime = (time) => {
    if (!time) return "N/A";
    return time;
  };

  const formatPrice = (price) => {
    if (!price) return "N/A";
    return `${price} MMK`;
  };

  const selectClasses =
    "w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 appearance-none";

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load trips</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the trip list.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Trips</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all registered trips in the system
          </p>
        </div>
        <Link
          to="/trips/new"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Trip
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Filters</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search trips..."
              className="w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
            />
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <select
              value={origin}
              onChange={handleFilterChange(setOrigin)}
              className={`${selectClasses} pl-9 ${origin ? "text-foreground" : "text-muted-foreground"}`}
            >
              <option value="">
                {isLoadingOrigins ? "Loading origins..." : "All Origins"}
              </option>
              {origins.map((o) => (
                <option key={o} value={o} className="text-foreground">
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Flag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <select
              value={destination}
              onChange={handleFilterChange(setDestination)}
              className={`${selectClasses} pl-9 ${destination ? "text-foreground" : "text-muted-foreground"}`}
            >
              <option value="">
                {isLoadingDestinations ? "Loading destinations..." : "All Destinations"}
              </option>
              {destinations.map((d) => (
                <option key={d} value={d} className="text-foreground">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <CalendarDays className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="date"
              value={travelDate}
              onChange={handleFilterChange(setTravelDate)}
              className="w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
            />
          </div>

          <div className="relative">
            <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <select
              value={userType}
              onChange={handleFilterChange(setUserType)}
              className={`${selectClasses} pl-9 ${userType ? "text-foreground" : "text-muted-foreground"}`}
            >
              <option value="">All User Types</option>
              <option value="local">Local</option>
              <option value="foreigner">Foreigner</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={includeBookableOnly}
              onClick={() => setIncludeBookableOnly((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${includeBookableOnly ? "bg-primary" : "bg-border"
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${includeBookableOnly ? "translate-x-6" : "translate-x-1"
                  }`}
              />
            </button>
            <span className="text-sm font-medium text-foreground">Bookable Only</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear Filters
            </button>
          )}
          <button
            type="button"
            onClick={handleApplyFilters}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className='overflow-x-auto'>
          <table className='w-full min-w-175'>
            <thead>
              <tr className="bg-secondary/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Route
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Bus
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Departure
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Arrival
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Price
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className='divide-y divide-border'>
              {trips.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <RouteIcon className="w-12 h-12 text-muted-foreground/50 mb-3" />
                      <p className="text-sm text-muted-foreground">No trips found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                trips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                          <RouteIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground">
                            {trip.route_origin || "N/A"} → {trip.route_destination || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-secondary/50 flex items-center justify-center shrink-0 overflow-hidden">
                          {trip.company_logo_url ? (
                            <img
                              src={trip.company_logo_url}
                              alt={trip.company_name || "Company"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Bus className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground">{trip.bus_number || "N/A"}</div>
                          <div className="text-xs text-muted-foreground">{trip.company_name || ""}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {formatTime(trip.departure_time)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {formatTime(trip.arrival_time)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        {formatPrice(trip.price.final_price)} ({trip.price.price_type})
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${trip.is_active
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                            : "bg-red-500/10 text-red-500 border-red-500/20"
                          }`}
                      >
                        {trip.status || (trip.is_active ? "Active" : "Inactive")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/trips/${trip.id}`}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/trips/${trip.id}/edit`}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                         <Link
                          to={`/trips/${trip.id}/seats`}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                          title="Seats"
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(trip.id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-secondary transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {Math.min((currentPage - 1) * pageSize + 1, total)}-
                {Math.min(currentPage * pageSize, total)}
              </span>{" "}
              of <span className="font-medium text-foreground">{total}</span> trips
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(Math.max(0, currentPage - 3), currentPage + 2)
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${p === currentPage
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary border border-border"
                      }`}
                  >
                    {p}
                  </button>
                ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TripList