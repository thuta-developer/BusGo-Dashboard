import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";
export function AdminLayout() {
  return <div className="flex h-screen bg-background overflow-hidden"> <Sidebar /> <main className="flex-1 overflow-y-auto"> <div className="max-w-7xl mx-auto px-6 py-6"> <Outlet /></div></main></div>;
}
