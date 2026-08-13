import { createBrowserRouter, Navigate } from "react-router";
import { AdminLayout } from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";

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

import { ProtectedRoute } from "./components/ProtectedRoute";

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

        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);