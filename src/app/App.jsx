import { RouterProvider } from "react-router";
import { router } from "./routers.jsx";
import { Toaster } from "react-hot-toast";
export default function App() {
  return (

    <>
      <Toaster position="top-right" reverseOrder={false} />

      <RouterProvider router={router} />
    </>

  )
}
