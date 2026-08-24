import { createBrowserRouter, Navigate } from "react-router";
import { AdminLayout } from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";

import { ProtectedRoute } from "./components/ProtectedRoute";

import UserList from "./pages/users/UserList";
import UserDetail from "./pages/users/UserDetail";
import UserEdit from "./pages/users/UserEdit";

import RoleList from "./pages/roles/RoleList"
import RoleCreate from "./pages/roles/RoleCreate"
import RoleDetail from "./pages/roles/RoleDetail";
import RoleEdit from "./pages/roles/RoleEdit";
import AssignPermissionsToRole from "./pages/roles/AssignPermissionsToRole";
import AssignRolesToUser from "./pages/roles/AssignRolesToUser";
import Login from "./pages/Login";
import BusCompanyList from "./pages/bus-companies/BusCompanyList";
import BusCompanyDetail from "./pages/bus-companies/BusCompanyDetail";
import BusCompanyEdit from "./pages/bus-companies/BusCompanyEdit";
import BusCompanyCreate from "./pages/bus-companies/BusCompanyCreate";
import BusList from "./pages/buses/BusList";
import BusCreate from "./pages/buses/BusCreate";
import BusDetail from "./pages/buses/BusDetail";
import BusEdit from "./pages/buses/BusEdit";
import BusSeats from "./pages/buses/BusSeats";

import RouteList from "./pages/routes/RouteList";
import RouteCreate from "./pages/routes/RouteCreate";
import RouteDetail from "./pages/routes/RouteDetail";
import RouteEdit from "./pages/routes/RouteEdit";

import TripList from "./pages/trips/TripList";
import TripCreate from "./pages/trips/TripCreate";
import TripDetail from "./pages/trips/TripDetail";
import TripEdit from "./pages/trips/TripEdit";
import TripSeat from "./pages/trips/TripSeat";


export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, Component: Dashboard },

          { path: "users", Component: UserList },
          { path: "users/:id", Component: UserDetail },
          { path: "users/:id/edit", Component: UserEdit },

          { path: "roles", Component: RoleList },
          { path: "roles/new", Component: RoleCreate },
          { path: "roles/:id", Component: RoleDetail },
          { path: "roles/:id/edit", Component: RoleEdit },
          { path: "roles/:id/permissions", Component: AssignPermissionsToRole },
          { path: "users/:id/roles", Component: AssignRolesToUser },

          { path: "bus-companies", Component: BusCompanyList },
          { path: "bus-companies/new", Component: BusCompanyCreate },
          { path: "bus-companies/:id", Component: BusCompanyDetail },
          { path: "bus-companies/:id/edit", Component: BusCompanyEdit },

          { path: "buses", Component: BusList },
          { path: "buses/new", Component: BusCreate },
          { path: "buses/:id", Component: BusDetail },
          { path: "buses/:id/edit", Component: BusEdit },
          { path: "buses/:id/seats", Component: BusSeats },


          { path: "routes", Component: RouteList },
          { path: "routes/new", Component: RouteCreate },
          { path: "routes/:id", Component: RouteDetail },
          { path: "routes/:id/edit", Component: RouteEdit },

          { path: "trips", Component: TripList },
          { path: "trips/new", Component: TripCreate },
          { path: "trips/:id", Component: TripDetail },
          { path: "trips/:id/edit", Component: TripEdit },
          {path: "trips/:id/seats", Component: TripSeat},

        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);