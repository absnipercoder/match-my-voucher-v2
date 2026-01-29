"use client"
import { User, ChevronDown, Lock, Settings } from "lucide-react"
import type { AgentProfile } from "@/lib/types/database"

interface CurrentUser {
  id: string
  name: string
  email: string
}

interface HeaderProps {
  isAuthenticated: boolean
  isMounted: boolean
  currentUser: CurrentUser
  agentProfile: AgentProfile | null
  showProfileDropdown: boolean
  setShowProfileDropdown: (show: boolean) => void
  setShowChangePasswordModal: (show: boolean) => void
  setShowSignInModal: (show: boolean) => void
  onSignOut: () => void
}

export function Header({
  isAuthenticated,
  isMounted,
  currentUser,
  agentProfile,
  showProfileDropdown,
  setShowProfileDropdown,
  setShowChangePasswordModal,
  setShowSignInModal,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <img src="/logo-icon.svg" alt="MatchMyVoucher.com logo" className="h-9 w-auto" />
        <div className="flex flex-col">
          <span className="font-semibold text-[#0F2537] tracking-tight text-sm">MatchMyVoucher.com</span>
          <span className="text-[11px] text-slate-500">Tenant directory & voucher-friendly leads</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {isAuthenticated && agentProfile && agentProfile.is_subscribed && agentProfile.agent_id && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full">
            <span className="text-[10px] text-slate-600">Agent ID:</span>
            <span className="text-xs font-bold text-[#0F2537] tracking-wide">{agentProfile.agent_id}</span>
          </div>
        )}
        {isAuthenticated && isMounted && (
          <div
            className="relative"
            onMouseEnter={() => setShowProfileDropdown(true)}
            onMouseLeave={() => setShowProfileDropdown(false)}
          >
            <div className="flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="rounded-full bg-[#0F2537]/10 p-1.5">
                <User className="w-3.5 h-3.5 text-[#0F2537]" />
              </div>
              <span className="text-xs text-slate-600">
                <span className="font-semibold text-[#0F2537]">{currentUser.name}</span>
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>

            {showProfileDropdown && (
              <div className="absolute right-0 top-full pt-1 w-48 z-50">
                <div className="bg-white border border-slate-200 rounded-lg shadow-lg py-1">
                  <button
                    onClick={() => {
                      setShowChangePasswordModal(true)
                      setShowProfileDropdown(false)
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Change Password
                  </button>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    onClick={onSignOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        {!isAuthenticated && (
          <button
            className="text-xs px-3 py-1 rounded-full bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] font-semibold shadow-sm"
            onClick={() => setShowSignInModal(true)}
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  )
}
