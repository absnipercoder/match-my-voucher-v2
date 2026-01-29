"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  Users,
  LayoutDashboard,
  Inbox,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  Briefcase,
  Building2,
} from "lucide-react"

interface AppSidebarProps {
  // dashboardTab props REMOVED
  isDashboardOpen: boolean
  setIsDashboardOpen: (open: boolean) => void
  isSidebarCollapsed: boolean
  setIsSidebarCollapsed: (collapsed: boolean) => void
  isAuthenticated: boolean

  setShowSignInModal: (show: boolean) => void
  setPendingAction: (action: string | null) => void
}

export function AppSidebar({
  isDashboardOpen,
  setIsDashboardOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isAuthenticated,
  setShowSignInModal,
  setPendingAction,
}: AppSidebarProps) {
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path + "/")

  const handleProtectedLink = (e: React.MouseEvent, path: string) => {
    if (!isAuthenticated) {
      e.preventDefault()
      setPendingAction(path)
      setShowSignInModal(true)
    }
  }

  return (
    <aside
      className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ${
        isSidebarCollapsed ? "w-16" : "w-56"
      }`}
    >
      <nav className="flex-1 py-4">
        <ul className="space-y-1 px-2">
          {/* Home */}
          <li>
            <Link
              href="/home"
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all ${
                isActive("/home") ? "bg-[#0F2537] text-stone-50 font-semibold" : "text-slate-700 hover:bg-slate-100"
              } ${isSidebarCollapsed ? "justify-center" : ""}`}
              title={isSidebarCollapsed ? "Home" : undefined}
            >
              <Home className="w-4 h-4 flex-shrink-0" />
              {!isSidebarCollapsed && "Home"}
            </Link>
          </li>

          {/* Tenant Directory */}
          <li>
            <Link
              href="/directory"
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all ${
                isActive("/directory")
                  ? "bg-[#0F2537] text-stone-50 font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              } ${isSidebarCollapsed ? "justify-center" : ""}`}
              title={isSidebarCollapsed ? "Tenant Directory" : undefined}
            >
              <Users className="w-4 h-4 flex-shrink-0" />
              {!isSidebarCollapsed && "Tenant Directory"}
            </Link>
          </li>

          {/* Dashboard with Submenu */}
          <li>
            <Link
              href="/dashboard/housing-profile"
              onClick={(e) => {
                if (!isAuthenticated) {
                    handleProtectedLink(e, "/dashboard/housing-profile")
                    return;
                }
                // Toggle accordion logic if strictly clicking the header
                // Here we just navigate to housing profile as default
                if (isActive("/dashboard")) {
                     // Keep open
                } else {
                    setIsDashboardOpen(true)
                }
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all ${
                isActive("/dashboard")
                  ? "bg-[#0F2537] text-stone-50 font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              } ${isSidebarCollapsed ? "justify-center" : ""}`}
              title={isSidebarCollapsed ? "My Dashboard" : undefined}
            >
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              {!isSidebarCollapsed && (
                <>
                  <span className="flex-1 text-left">My Dashboard</span>
                  {isAuthenticated &&
                    (isDashboardOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                </>
              )}
            </Link>

            {!isSidebarCollapsed && isDashboardOpen && isAuthenticated && (
              <ul className="mt-1 ml-4 space-y-1 border-l-2 border-slate-200 pl-3">
                <li>
                  <Link
                    href="/dashboard/housing-profile"
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${
                      pathname === "/dashboard/housing-profile"
                        ? "bg-[#E7ECED] text-[#0F2537] font-semibold"
                        : "text-slate-700 hover:bg-[#E7ECED] hover:text-[#0F2537]"
                    }`}
                  >
                    <Home className="w-3.5 h-3.5 flex-shrink-0" />
                    Housing Profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/agent-profile"
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${
                      pathname === "/dashboard/agent-profile"
                        ? "bg-[#E7ECED] text-[#0F2537] font-semibold"
                        : "text-slate-700 hover:bg-[#E7ECED] hover:text-[#0F2537]"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                    Agent Profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/my-units"
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${
                      pathname === "/dashboard/my-units"
                        ? "bg-[#E7ECED] text-[#0F2537] font-semibold"
                        : "text-slate-700 hover:bg-[#E7ECED] hover:text-[#0F2537]"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                    My Units
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Inbox */}
          <li>
            <Link
               href="/inbox"
               onClick={(e) => handleProtectedLink(e, "/inbox")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all ${
                isActive("/inbox") ? "bg-[#0F2537] text-stone-50 font-semibold" : "text-slate-700 hover:bg-slate-100"
              } ${isSidebarCollapsed ? "justify-center" : ""}`}
              title={isSidebarCollapsed ? "Inbox" : undefined}
            >
              <Inbox className="w-4 h-4 flex-shrink-0" />
              {!isSidebarCollapsed && "Inbox"}
            </Link>
          </li>

          {/* Resources */}
          <li>
            <Link
              href="/resources"
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all ${
                isActive("/resources")
                  ? "bg-[#0F2537] text-stone-50 font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              } ${isSidebarCollapsed ? "justify-center" : ""}`}
              title={isSidebarCollapsed ? "Resources" : undefined}
            >
              <BookOpen className="w-4 h-4 flex-shrink-0" />
              {!isSidebarCollapsed && "Resources"}
            </Link>
          </li>
        </ul>
      </nav>
      <div className="p-2 border-t border-slate-200">
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="w-full flex items-center justify-center p-2 text-slate-600 hover:bg-slate-100 rounded transition-colors"
        >
          {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  )
}
