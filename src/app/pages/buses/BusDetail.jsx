import React, { useRef, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router'
import {
  ArrowLeft,
  Bus,
  Building2,
  Pencil,
  Trash2,
  Loader2,
  Image as ImageIcon,
  Armchair,
  Cog,
  Hash,
  CalendarClock,
  ToggleLeft,
  Upload,
  X,
  Phone,
  Mail,
  MapPin,
  LayoutGrid,
  ListChecks,
} from 'lucide-react'
import {
  useGetBusDetailQuery,
  useDeleteBusMutation,
  useUploadBusImageMutation,
} from '../../../store/api/BusApi'
import toast from 'react-hot-toast'

const BusDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const { data: bus, isLoading, isError } = useGetBusDetailQuery(id)
  const [deleteBus, { isLoading: isDeleting }] = useDeleteBusMutation()
  const [uploadImage, { isLoading: isUploading }] = useUploadBusImageMutation()

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate it's an image
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file")
      return
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Bus image must be less than 5MB")
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please choose a bus image first")
      return
    }

    try {
      await uploadImage({ id, file: selectedFile }).unwrap()
      toast.success("Bus image uploaded successfully")
      setSelectedFile(null)
      setPreviewUrl(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to upload bus image")
    }
  }

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this bus?")) return
    try {
      await deleteBus(id).unwrap()
      toast.success("Bus deleted successfully")
      navigate("/buses")
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete bus")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isError || !bus) {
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

  const infoItems = [
    { label: "Bus Number", value: bus.bus_number || "N/A", icon: Hash },
    { label: "Total Seats", value: bus.total_seats ?? "N/A", icon: Armchair },
    { label: "Bus Type", value: bus.bus_type || "N/A", icon: Cog },
    { label: "Status", value: bus.is_active ? "Active" : "Inactive", icon: ToggleLeft },
    {
      label: "Created At",
      value: bus.created_at ? new Date(bus.created_at).toLocaleDateString() : "N/A",
      icon: CalendarClock,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to="/buses"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Buses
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
              {bus.name || "Bus"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {bus.bus_number || `Bus #${bus.id || "n/a"}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/buses/${bus.id}/seats`}
            className="inline-flex items-center gap-2 bg-card border border-border text-foreground rounded-lg px-4 py-2 text-sm font-medium hover:text-primary hover:border-primary/40 transition-colors"
          >
            <LayoutGrid className="w-4 h-4" />
            Seats
          </Link>
          <Link
            to={`/buses/${bus.id}/edit`}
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

      {/* Status banner */}
      <div
        className={`flex items-center gap-3 rounded-xl border p-4 ${
          bus.is_active
            ? "bg-emerald-500/5 border-emerald-500/20"
            : "bg-red-500/5 border-red-500/20"
        }`}
      >
        <div
          className={`w-2.5 h-2.5 rounded-full ${
            bus.is_active ? "bg-emerald-500" : "bg-red-500"
          }`}
        />
        <div>
          <div className="text-sm font-medium text-foreground">
            {bus.is_active ? "Active Bus" : "Inactive Bus"}
          </div>
          <div className="text-xs text-muted-foreground">
            {bus.is_active
              ? "This bus is visible and available in the system."
              : "This bus is hidden and unavailable in the system."}
          </div>
        </div>
      </div>

      {/* Info grid */}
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

      {/* Features */}
      {bus.features && bus.features.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ListChecks className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Bus Features</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {bus.features.map((feature, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full px-3 py-1 text-xs font-medium"
              >
                <ListChecks className="w-3 h-3" />
                {feature}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Company Information */}
      {bus.company && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-base font-semibold text-foreground">Company Information</h2>
          </div>

          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 overflow-hidden">
              {bus.company.logo_url ? (
                <img
                  src={bus.company.logo_url}
                  alt={`${bus.company.name} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="text-base font-semibold text-foreground">{bus.company.name}</div>
              <div className="text-xs text-muted-foreground">
                {bus.company.is_active ? "Active Company" : "Inactive Company"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="w-4 h-4 shrink-0" />
              <span className="truncate">{bus.company.contact_phone || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4 shrink-0" />
              <span className="truncate">{bus.company.email || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="truncate">{bus.company.address || "N/A"}</span>
            </div>
          </div>
        </div>
      )}

      {/* Bus Image Upload Section */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <ImageIcon className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">Bus Image</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-5">
          Upload or update the image for this bus.
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Current / preview image */}
          <div className="shrink-0">
            <div className="w-40 h-32 rounded-2xl border border-border bg-secondary/20 flex items-center justify-center overflow-hidden">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Bus image preview"
                  className="w-full h-full object-cover"
                />
              ) : bus.bus_image_url ? (
                <img
                  src={bus.bus_image_url}
                  alt={`${bus.name} bus`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-muted-foreground gap-2">
                  <Bus className="w-8 h-8" />
                  <span className="text-xs">No image</span>
                </div>
              )}
            </div>
          </div>

          {/* Upload controls */}
          <div className="flex-1 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-secondary text-foreground border border-border rounded-lg px-4 py-2 text-sm font-medium hover:bg-secondary/70 transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                {previewUrl ? "Choose Different Image" : "Choose Image"}
              </button>

              <button
                type="button"
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Image
                  </>
                )}
              </button>

              {selectedFile && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    setPreviewUrl(null)
                    if (fileInputRef.current) fileInputRef.current.value = ""
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              )}
            </div>

            {selectedFile ? (
              <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 border border-primary/20 rounded-lg px-3 py-2 w-fit">
                <span className="font-medium">{selectedFile.name}</span>
                <span className="text-muted-foreground">
                  ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Supported formats: JPG, PNG, SVG, WEBP. Max size: 5MB.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BusDetail