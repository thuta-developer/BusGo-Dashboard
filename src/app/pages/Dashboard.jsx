import {
  Users,
  Bus,
  TicketCheck,
  CreditCard,
  CalendarClock,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Route,
  Building2,
  MoreHorizontal,
  Search,
  Download,
} from "lucide-react";

const stats = [
  {
    label: "Total Revenue",
    value: "$48,320",
    change: "+12.5%",
    trend: "up",
    icon: Wallet,
    iconBg: "bg-primary/10 text-primary",
    sub: "vs last month",
  },
  {
    label: "Total Bookings",
    value: "1,284",
    change: "+8.2%",
    trend: "up",
    icon: TicketCheck,
    iconBg: "bg-emerald-500/10 text-emerald-500",
    sub: "vs last month",
  },
  {
    label: "Active Buses",
    value: "126",
    change: "+3.1%",
    trend: "up",
    icon: Bus,
    iconBg: "bg-cyan-500/10 text-cyan-500",
    sub: "vs last month",
  },
  {
    label: "Registered Users",
    value: "9,847",
    change: "-2.4%",
    trend: "down",
    icon: Users,
    iconBg: "bg-amber-500/10 text-amber-500",
    sub: "vs last month",
  },
];

const recentBookings = [
  {
    id: "#BK-2041",
    passenger: "Aung Ko Ko",
    route: "Yangon → Mandalay",
    bus: "YBS-042",
    date: "Aug 12, 2026",
    amount: "$24.50",
    status: "Confirmed",
  },
  {
    id: "#BK-2040",
    passenger: "Su Su Hlaing",
    route: "Yangon → Naypyidaw",
    bus: "YBS-017",
    date: "Aug 12, 2026",
    amount: "$18.00",
    status: "Pending",
  },
  {
    id: "#BK-2039",
    passenger: "Min Thu",
    route: "Mandalay → Bagan",
    bus: "MDY-008",
    date: "Aug 11, 2026",
    amount: "$22.00",
    status: "Confirmed",
  },
  {
    id: "#BK-2038",
    passenger: "Hla Myint",
    route: "Yangon → Bago",
    bus: "YBS-031",
    date: "Aug 11, 2026",
    amount: "$12.00",
    status: "Cancelled",
  },
  {
    id: "#BK-2037",
    passenger: "Naw Phaw",
    route: "Naypyidaw → Taunggyi",
    bus: "NPY-005",
    date: "Aug 10, 2026",
    amount: "$28.50",
    status: "Confirmed",
  },
];

const weeklyRevenue = [
  { day: "Mon", value: 4200 },
  { day: "Tue", value: 5100 },
  { day: "Wed", value: 3800 },
  { day: "Thu", value: 6200 },
  { day: "Fri", value: 7400 },
  { day: "Sat", value: 8900 },
  { day: "Sun", value: 6800 },
];

const topRoutes = [
  { route: "Yangon → Mandalay", trips: 342, occupancy: 92, revenue: "$8,240" },
  { route: "Yangon → Naypyidaw", trips: 286, occupancy: 87, revenue: "$5,148" },
  { route: "Mandalay → Bagan", trips: 154, occupancy: 79, revenue: "$3,388" },
  { route: "Yangon → Bago", trips: 128, occupancy: 74, revenue: "$1,536" },
  { route: "Naypyidaw → Taunggyi", trips: 96, occupancy: 68, revenue: "$2,736" },
];

const statusStyles = {
  Confirmed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  Cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

export default function Dashboard() {
  const maxRevenue = Math.max(...weeklyRevenue.map((d) => d.value));

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back! Here's what's happening with your bus operations today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Quick search..."
              className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 w-48"
            />
          </div>
          <button className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === "up" ? ArrowUpRight : ArrowDownRight;
          return (
            <div
              key={stat.label}
              className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4">
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                    stat.trend === "up" ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  <TrendIcon className="w-3.5 h-3.5" />
                  {stat.change}
                </span>
                <span className="text-xs text-muted-foreground">{stat.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart + Top Routes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Revenue Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-foreground">Weekly Revenue</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Revenue generated this week</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                Revenue
              </span>
              <select className="bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option>This Week</option>
                <option>Last Week</option>
                <option>This Month</option>
              </select>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 h-48">
            {weeklyRevenue.map((d) => (
              <div key={d.day} className="flex flex-col items-center gap-2 flex-1 group">
                <div className="relative flex items-end w-full justify-center">
                  <div
                    className="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-primary/40 to-primary group-hover:from-primary/60 group-hover:to-primary transition-colors"
                    style={{ height: `${(d.value / maxRevenue) * 160}px` }}
                  />
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-foreground bg-secondary border border-border rounded px-2 py-0.5 whitespace-nowrap">
                    ${d.value.toLocaleString()}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Routes */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-foreground">Top Routes</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Best performing routes</p>
            </div>
            <Route className="w-5 h-5 text-muted-foreground" />
          </div>

          <div className="space-y-4">
            {topRoutes.map((r) => (
              <div key={r.route}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-foreground font-medium">{r.route}</span>
                  <span className="text-xs text-muted-foreground">{r.revenue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                      style={{ width: `${r.occupancy}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{r.occupancy}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">Recent Bookings</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Latest booking transactions</p>
          </div>
          <button className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors font-medium">
            View All
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-secondary/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Booking ID
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Passenger
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Route
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Bus
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Amount
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-medium text-primary">{booking.id}</td>
                  <td className="px-5 py-3.5 text-sm text-foreground">{booking.passenger}</td>
                  <td className="px-5 py-3.5 text-sm text-foreground">{booking.route}</td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{booking.bus}</td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{booking.date}</td>
                  <td className="px-5 py-3.5 text-sm font-medium text-foreground">{booking.amount}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={booking.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-3 bg-card/50 border border-border rounded-xl p-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">32 Bus Companies</div>
            <div className="text-xs text-muted-foreground">3 pending approval</div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-card/50 border border-border rounded-xl p-4">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
            <Route className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">58 Routes</div>
            <div className="text-xs text-muted-foreground">12 added this month</div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-card/50 border border-border rounded-xl p-4">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <CalendarClock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">214 Schedules</div>
            <div className="text-xs text-muted-foreground">Running today</div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-card/50 border border-border rounded-xl p-4">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">$8,420 Today</div>
            <div className="text-xs text-muted-foreground">Payment collected</div>
          </div>
        </div>
      </div>
    </div>
  );
}