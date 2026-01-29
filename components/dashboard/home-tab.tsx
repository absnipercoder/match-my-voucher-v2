"use client"

import { useState } from "react"
import { User, Eye, Home, Briefcase, Search, MessageCircle, ChevronUp, ChevronDown } from "lucide-react"
import type { AgentProfile as AgentProfileType } from "@/lib/types/database"

interface HomeTabProps {
  isAuthenticated: boolean
  onSignIn: () => void
  howItWorksOpen: boolean
  setHowItWorksOpen: (open: boolean) => void
  howItWorksRole: string
  setHowItWorksRole: (role: string) => void
  agentSearchId: string
  setAgentSearchId: (id: string) => void
  foundAgent: AgentProfileType | null
  onSearchAgent: () => void
  onConnectWithAgent: (agent: AgentProfileType) => void
}

export function HomeTab({
  isAuthenticated,
  onSignIn,
  howItWorksOpen,
  setHowItWorksOpen,
  howItWorksRole,
  setHowItWorksRole,
  agentSearchId,
  setAgentSearchId,
  foundAgent,
  onSearchAgent,
  onConnectWithAgent,
}: HomeTabProps) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="bg-[#0F2537] rounded-2xl p-8 mb-8">
        <div className="flex items-center gap-6">
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2 text-white">Find Your Perfect Housing Match</h1>
            <p className="text-slate-200 text-sm mb-4">
              Connect voucher holders with voucher-friendly landlords and agents. Create your profile and get matched
              today.
            </p>
            {!isAuthenticated && (
              <button
                onClick={onSignIn}
                className="bg-white text-[#0F2537] px-5 py-2 rounded-full text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Get Started
              </button>
            )}
          </div>
          <img
            src="/diverse-group-friends.png"
            alt="Happy families finding homes"
            className="w-32 h-32 rounded-xl object-cover hidden md:block"
          />
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white rounded-xl border border-slate-200 mb-6">
        <button
          onClick={() => setHowItWorksOpen(!howItWorksOpen)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <h2 className="text-sm font-semibold text-[#0F2537]">How It Works</h2>
          {howItWorksOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {howItWorksOpen && (
          <div className="px-4 pb-4">
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setHowItWorksRole("tenant")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  howItWorksRole === "tenant" ? "bg-[#0F2537] text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                For Tenants
              </button>
              <button
                onClick={() => setHowItWorksRole("agent")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  howItWorksRole === "agent" ? "bg-[#0F2537] text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                For Agents
              </button>
            </div>
            {howItWorksRole === "tenant" ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <User className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">1. Create Your Profile</h3>
                  <p className="text-xs text-slate-600">Share your housing needs, voucher type, and preferences.</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <Eye className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">2. Get Discovered</h3>
                  <p className="text-xs text-slate-600">Agents and landlords can find you in our directory.</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <Home className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">3. Find Your Home</h3>
                  <p className="text-xs text-slate-600">
                    Connect with agents and find your perfect voucher-friendly home.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <Briefcase className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">1. Register as Agent</h3>
                  <p className="text-xs text-slate-600">Create your agent profile and get your unique Agent ID.</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <Search className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">2. Browse Directory</h3>
                  <p className="text-xs text-slate-600">
                    Access our tenant directory to find qualified voucher holders.
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <MessageCircle className="w-4 h-4 text-[#0F2537]" />
                  </div>
                  <h3 className="text-xs font-semibold text-[#0F2537] mb-1">3. Connect & Match</h3>
                  <p className="text-xs text-slate-600">Reach out to tenants and help them find their perfect home.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Agent Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-semibold text-[#0F2537] mb-3">Find an Agent</h2>
        <p className="text-xs text-slate-600 mb-3">Have an Agent ID? Search for them here to connect directly.</p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Enter Agent ID (e.g., AG-XX-1234)"
            value={agentSearchId}
            onChange={(e) => setAgentSearchId(e.target.value)}
            className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2537]"
          />
          <button
            onClick={onSearchAgent}
            className="px-4 py-2 bg-[#0F2537] text-white text-xs font-medium rounded-lg hover:bg-[#1a4a6d] transition-colors"
          >
            Search
          </button>
        </div>
        {foundAgent && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#0F2537]">
                  {foundAgent.first_name} {foundAgent.last_name}
                </p>
                <p className="text-xs text-slate-600">{foundAgent.broker_company}</p>
                <p className="text-xs text-slate-500 mt-1">{foundAgent.bio}</p>
              </div>
              <button
                onClick={() => onConnectWithAgent(foundAgent)}
                className="px-3 py-1.5 bg-[#0F2537] text-white text-xs font-medium rounded-full hover:bg-[#1a4a6d]"
              >
                Connect
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
