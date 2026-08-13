import { NavLink } from "react-router";
import { clsx } from "clsx";
import { LayoutDashboard, Users, Shield, Building2, Bus, Route, CalendarClock, Armchair, TicketCheck, CreditCard, ScrollText, BusIcon } from "lucide-react";
const navGroups = [{
  group: "",
  items: [{
    label: "Dashboard",
    to: "/",
    icon: LayoutDashboard
  }]
}, {
  group: "Access Control",
  items: [{
    label: "Users",
    to: "/users",
    icon: Users
  }, {
    label: "Roles",
    to: "/roles",
    icon: Shield
  },]
}, {
  group: "Fleet Management",
  items: [{
    label: "Bus Companies",
    to: "/bus-companies",
    icon: Building2
  }, {
    label: "Buses",
    to: "/buses",
    icon: Bus
  }]
}, {
  group: "Operations",
  items: [{
    label: "Routes",
    to: "/routes",
    icon: Route
  }, {
    label: "Schedules",
    to: "/schedules",
    icon: CalendarClock
  }, {
    label: "Seats",
    to: "/seats",
    icon: Armchair
  }]
}, {
  group: "Transactions",
  items: [{
    label: "Bookings",
    to: "/bookings",
    icon: TicketCheck
  }, {
    label: "Payments",
    to: "/payments",
    icon: CreditCard
  }]
}, {
  group: "System",
  items: [{
    label: "Audit Logs",
    to: "/audit-logs",
    icon: ScrollText
  }]
}];
function NavItemLink({
  item
}) {
  if (!item.to) return null;
  const Icon = item.icon;
  return <NavLink to={item.to} end={item.to === "/"} className={({
    isActive
  }) => clsx("flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all group", isActive ? "bg-primary/15 text-primary font-medium" : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent")}>{({
    isActive
  }) => <> <Icon className={clsx("w-4 h-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} /> <span className="truncate">{item.label}</span></>}</NavLink>;
}
export function Sidebar() {
  return <aside className="flex flex-col w-56 shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-y-auto"> <div className="flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border"> <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0"> <BusIcon className="w-4 h-4 text-white" /></div> <div> <div className="text-sm font-semibold text-foreground leading-none">BusAdmin</div> <div className="text-xs text-muted-foreground mt-0.5">Myanmar</div></div></div> <nav className="flex-1 px-2 py-3 space-y-0.5">{navGroups.map(group => <div className="mb-3">{group.group && <div className="px-3 mb-1.5 text-xs font-medium text-muted-foreground/60 uppercase tracking-widest font-mono">{group.group}</div>}{group.items.map(item => <NavItemLink item={item} />)}</div>)}</nav> <div className="px-4 py-3 border-t border-sidebar-border"> <div className="flex items-center gap-2"> <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">KZ</div> <div className="flex-1 min-w-0"> <div className="text-xs font-medium text-foreground truncate">Kyaw Zin Thant</div> <div className="text-xs text-muted-foreground">Super Admin</div></div></div></div></aside>;
}
