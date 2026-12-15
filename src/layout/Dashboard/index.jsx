import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Menu,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import ShipmentOrder from "../../pages/ShipmentOrder/index";
import { getAvatarData } from "../../utils/helper";
import AnalyticsDashboard from "../../pages/AnalyticsDashboard";
import RolesPermissions from "../../pages/RolesPermissions";
import ProtectedRoute from "../../components/ProtectedRoute";

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const pageTitle =
    location.pathname === "/dashboard"
      ? "Dashboard"
      : location.pathname
        .split("/")
        .filter(Boolean)
        .pop()
        ?.replace(/[-_]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()) ||
      "Dashboard";

  const employeeName = user?.employeeId?.name || "User";
  const designation = user?.employeeId?.designation || "Employee";
  const initials = user
    ? getAvatarData(user?.employeeId?.name || "").initials
    : "U";

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f8fa] font-['Inter',system-ui,sans-serif] text-slate-800">
      {/* Sidebar component */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Clean corporate top bar */}
        <header className="z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen((previous) => !previous)}
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="cursor-pointer flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {sidebarOpen ? <ArrowLeft size={19} /> : <ArrowRight size={20} />}
            </button>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                {/* <ShieldCheck size={16} className="shrink-0 text-slate-500" />
                <span className="text-sm font-semibold tracking-wide text-slate-500 sm:text-base">
                  HRM
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-300" /> */}
                <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                  Hey, {user?.employeeId?.name?.split(" ")[0]}
                </h1>
              </div>
              {/* <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                Human Resource Management
              </p> */}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              aria-label="User profile"
              className="flex items-center gap-3 rounded-xl p-1.5 text-left transition "
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-700">
                {initials}
              </div>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-semibold leading-4 text-slate-800">
                  {employeeName}
                </p>
                <p className="mt-1 max-w-40 truncate text-xs text-slate-500">
                  {designation}
                </p>
              </div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto sidebar-scroll bg-[#f7f8fa] p-4 sm:p-6 lg:p-8">
          <div className="mx-auto min-h-full w-full max-w-[1800px]">
            <Routes>
              <Route
                path="/*"
                element={<Navigate to="/operations/shipment-order" replace />}
              />
              <Route path="/operations/shipment-analytics" element={<AnalyticsDashboard />} />
              {/* <Route path="/operations/shipment-order" element={<ShipmentOrder />} /> */}
              <Route 
                  path="/operations/shipment-order" 
                  element={
                      <ProtectedRoute
                          module="operations-shipment-order"
                          action="edit"
                      >
                        <ShipmentOrder />
                      </ProtectedRoute>
                  }
              />
              <Route path="/administartion/roles-permissions" element={<RolesPermissions />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
