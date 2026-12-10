import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ChevronDown,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  BriefcaseBusiness,
  TrendingUp,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { useMutation } from "@tanstack/react-query";
import apis from "../apis";
import { toast } from "react-toastify";

const sidebarSections = [
  {
    title: "Operation Modules",
    icon: BriefcaseBusiness,
    items: [
      {
        icon: LayoutDashboard,
        label: "Shipment Order",
        path: "/operations/shipment-order",
        module: "operations-shipment-order",
      },
      {
        icon: TrendingUp,
        label: "Shipment Analytics",
        path: "/operations/shipment-analytics",
        module: "operations-shipment-analytics",
      },
    ],
  },
  {
    title: "Administration Modules",
    icon: SlidersHorizontal,
    items: [
      {
        icon: ShieldCheck,
        label: "Roles & Permissions",
        path: "/administartion/roles-permissions",
        module: "administartion-roles-permissions",
      },
    ],
  },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const { permissions, user } = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [openSections, setOpenSections] = useState({
    "Operation Modules": true,
    "Administration Modules": true,
  });

  const toggleSection = (title) => {
    setOpenSections((previous) => ({
      ...previous,
      [title]: !previous[title],
    }));
  };

  // Show only modules the current user is allowed to view.
  const visibleSections = sidebarSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (permissions == null) return false;

        const roleActions = permissions[item.module] || [];
        const additionalGrants = user?.additionalPermissions?.grant || [];
        const additionalActions = additionalGrants
          .filter((grant) => grant.module === item.module)
          .flatMap((grant) => grant.actions || []);

        return [...roleActions, ...additionalActions].includes("view");
      }),
    }))
    .filter((section) => section.items.length > 0);

  const { mutate: logoutUser } = useMutation({
    mutationFn: () => apis.logOut(),
    onSuccess: () => {
      dispatch(logout());
      navigate("/login", { replace: true });
      toast.success("Logged out successfully.");
    },
    onError: (error) => {
      toast.error(
        typeof error === "string"
          ? error
          : "Logout failed. Please try again."
      );
    },
  });

  useEffect(() => {
    const checkWidth = () => {
      if (window.innerWidth <= 448) {
        setSidebarOpen(false);
      }
    };

    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, [setSidebarOpen]);

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-slate-200 bg-white
          shadow-[8px_0_28px_rgba(15,23,42,0.05)]
          transition-[width,transform] duration-300 ease-in-out
          lg:static lg:translate-x-0
          ${
            sidebarOpen
              ? "w-72 translate-x-0"
              : "w-0 -translate-x-full lg:w-24 lg:translate-x-0"
          }
        `}
      >
        <div className="flex h-full min-h-0 flex-col">
          {/* Navigation */}
          <nav className="sidebar-light-scroll sidebar-scroll flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 py-6">
            {permissions == null ? (
              <div className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">
                Loading navigation...
              </div>
            ) : visibleSections.length === 0 ? (
              <div className="px-3 py-4 text-sm leading-6 text-slate-400">
                No modules available.
              </div>
            ) : (
              visibleSections.map((section) => {
                const SectionIcon = section.icon;
                const isSectionOpen =
                  !sidebarOpen || openSections[section.title];

                return (
                  <section key={section.title} className="">
                    <button
                      type="button"
                      onClick={() => {
                        if (sidebarOpen) toggleSection(section.title);
                      }}
                      aria-expanded={isSectionOpen}
                      className={`
                        flex h-9 w-full items-center rounded-lg px-3
                        text-left text-[11px] font-bold uppercase tracking-[0.12em]
                        text-slate-400 transition-colors duration-200 cursor-pointer
                        ${
                          sidebarOpen
                            ? "justify-between hover:bg-slate-50 hover:text-slate-600"
                            : "justify-center pointer-events-none"
                        }
                      `}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {!sidebarOpen && (
                          <SectionIcon
                            size={18}
                            strokeWidth={1.9}
                            className="shrink-0 text-slate-500"
                          />
                        )}
                        {sidebarOpen && (
                          <span className="truncate">{section.title}</span>
                        )}
                      </span>

                      {sidebarOpen && (
                        <ChevronDown
                          size={15}
                          className={`
                            shrink-0 text-slate-400 transition-transform duration-200
                            ${openSections[section.title] ? "rotate-0" : "-rotate-90"}
                          `}
                        />
                      )}
                    </button>

                    <div
                      className={`
                        overflow-hidden transition-all duration-300 ease-in-out
                        ${
                          isSectionOpen
                            ? "max-h-[600px] opacity-100"
                            : "max-h-0 opacity-0"
                        }
                      `}
                    >
                      <div className="space-y-1">
                        {section.items.map((item) => {
                          const isActive =
                            location.pathname === item.path ||
                            location.pathname.startsWith(`${item.path}/`);
                          const ItemIcon = item.icon;

                          return (
                            <Link
                              key={item.path}
                              to={item.path}
                              title={!sidebarOpen ? item.label : undefined}
                              onClick={() => {
                                if (window.innerWidth < 1024) {
                                  setSidebarOpen(false);
                                }
                              }}
                              className={`
                                group flex h-11 items-center rounded-xl
                                px-3 text-sm font-medium
                                whitespace-nowrap transition-all duration-200
                                ${
                                  sidebarOpen
                                    ? "mx-1 justify-start gap-3"
                                    : "mx-0 justify-center"
                                }
                                ${
                                  isActive
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                }
                              `}
                            >
                              <ItemIcon
                                size={19}
                                strokeWidth={2}
                                className={`
                                  shrink-0 transition-transform duration-200
                                  ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-800"}
                                `}
                              />

                              <span
                                className={`
                                  min-w-0 overflow-hidden text-ellipsis
                                  transition-all duration-200
                                  ${
                                    sidebarOpen
                                      ? "max-w-48 translate-x-0 opacity-100"
                                      : "max-w-0 -translate-x-2 opacity-0"
                                  }
                                `}
                              >
                                {item.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                );
              })
            )}
          </nav>

          {/* Account / logout */}
          <div className="shrink-0 border-t border-slate-200 p-3">
            <button
              type="button"
              onClick={() => logoutUser()}
              className={`
                flex h-11 w-full items-center rounded-xl
                text-sm font-medium text-slate-500
                transition-colors duration-200
                hover:bg-rose-50 hover:text-rose-600 cursor-pointer
                ${
                  sidebarOpen
                    ? "justify-center gap-3 px-3"
                    : "justify-center px-0"
                }
              `}
            >
              <LogOut size={18} className="shrink-0" />
              {sidebarOpen && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
