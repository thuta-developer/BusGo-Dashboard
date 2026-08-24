import { NavLink, useNavigate } from "react-router"
import { clsx } from "clsx"
import {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  Bus,
  Route,
  CalendarClock,
  Armchair,
  TicketCheck,
  CreditCard,
  ScrollText,
  LogOut,
  Loader2,
} from "lucide-react"
import { useProfileQuery, useLogoutMutation } from "../../store/api/AuthApi" // Path ကို သင့် folder structure အတိုင်း ပြင်ပါ
import toast from "react-hot-toast"

const NAV_GROUPS = [
  {
    group: "",
    items: [{ label: "Dashboard", to: "/", icon: LayoutDashboard }],
  },
  {
    group: "Access Control",
    items: [
      { label: "Users", to: "/users", icon: Users },
      { label: "Roles", to: "/roles", icon: Shield },
    ],
  },
  {
    group: "Fleet Management",
    items: [
      { label: "Bus Companies", to: "/bus-companies", icon: Building2 },
      { label: "Buses", to: "/buses", icon: Bus },
    ],
  },
  {
    group: "Operations",
    items: [
      { label: "Routes", to: "/routes", icon: Route },
      { label: "Trips", to: "/trips", icon: CalendarClock },
      { label: "Seats", to: "/seats", icon: Armchair },
    ],
  },
  {
    group: "Transactions",
    items: [
      { label: "Bookings", to: "/bookings", icon: TicketCheck },
      { label: "Payments", to: "/payments", icon: CreditCard },
    ],
  },
  {
    group: "System",
    items: [{ label: "Audit Logs", to: "/audit-logs", icon: ScrollText }],
  },
]

function NavItemLink({ item }) {
  if (!item.to) return null
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      className={({ isActive }) =>
        clsx(
          "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all group",
          isActive
            ? "bg-primary/15 text-primary font-medium"
            : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent"
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={clsx(
              "w-4 h-4 shrink-0",
              isActive
                ? "text-primary"
                : "text-muted-foreground group-hover:text-foreground"
            )}
          />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

export function Sidebar() {
  const navigate = useNavigate()

  // 1. Profile API Call (Logged in user ရဲ့ profile ကို ယူမည်)
  const { data: profileData, isLoading: isProfileLoading } = useProfileQuery()
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation()

  // API မှ user data ရလျှင် ၎င်းကိုသုံးမည်၊ မရလျှင် localStorage မှ ယူမည်
  const userName =
    profileData?.name ||
    profileData?.full_name ||
    "User"
  const userRole =
    profileData?.role?.name ||
    profileData?.role ||
    "Admin"

  const avatarInitials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase()


  const handleLogout = async () => {
    if (!window.confirm("Are you sure you want to logout?")) return

    try {
      const refreshToken = localStorage.getItem("busgo_refresh_token")
      await logoutApi(refreshToken).unwrap()
      toast.success("Logged out successfully")
    } catch (error) {
      console.error("Logout API failed:", error)
    } finally {
      localStorage.removeItem("busgo_access_token")
      localStorage.removeItem("busgo_refresh_token")
      
      navigate("/login")
    }
  }

  return (
    <aside className="flex flex-col w-56 shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-y-auto">
      {/* App Header & Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border">
        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-primary/10">
          <img
            src="./assets/busgo-white.png"
            alt="BusAdmin Logo"
            className="w-full h-full object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none"
            }}
          />
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground leading-none">
            BusGo Dashboard
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_GROUPS.map((group, index) => (
          <div key={group.group || index} className="mb-3">
            {group.group && (
              <div className="px-3 mb-1.5 text-xs font-medium text-muted-foreground/60 uppercase tracking-widest font-mono">
                {group.group}
              </div>
            )}
            {group.items.map((item) => (
              <NavItemLink key={item.to} item={item} />
            ))}
          </div>
        ))}
      </nav>

      {/* User Profile & Logout Section */}
      <div className="px-3 py-3 border-t border-sidebar-border space-y-2">
        <div className="flex items-center gap-2 px-1">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
            {isProfileLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              avatarInitials
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-foreground truncate">
              {isProfileLoading ? "Loading..." : userName}
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {userRole}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoggingOut ? (
            <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
          ) : (
            <LogOut className="w-4 h-4 shrink-0" />
          )}
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </aside>
  )
}