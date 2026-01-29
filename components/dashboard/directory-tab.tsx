"use client"

import { useState } from "react"
import { Search, MapPin, Home, Banknote, Clock, User, MessageCircle, PawPrint, FileText } from "lucide-react"
import type { Property as UnitType } from "@/lib/types/database"
import { Modal, TextArea, Select, Toast } from "@/components/ui/form-elements"
import { BOROUGHS, VOUCHER_TYPES, READINESS_OPTIONS } from "@/components/dashboard/constants"


interface DirectoryTabProps {
  search: string
  setSearch: (s: string) => void
  filters: { borough: string; voucherType: string; bedrooms: string; readiness: string }
  setFilters: (f: any) => void
  tenants: any[]
  isAuthenticated: boolean
  userProperties: any[]
  onSignIn: () => void
  onCreateMatch: (housingProfileId: string, propertyId: string, message?: string) => Promise<void>
}

export function DirectoryTab({
  search,
  setSearch,
  filters,
  setFilters,
  tenants,
  isAuthenticated,
  userProperties, // Renamed from units to match update
  onSignIn,
  onCreateMatch, // Added prop
}: DirectoryTabProps) {
  const [selectedTenant, setSelectedTenant] = useState<any>(null)
  const [showProfileModal, setShowProfileModal] = useState(false)
  
  // Match modal state
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [matchingTenant, setMatchingTenant] = useState<any>(null)
  const [selectedPropertyId, setSelectedPropertyId] = useState("")
  const [matchMessage, setMatchMessage] = useState("")
  const [isMatching, setIsMatching] = useState(false)
  const [matchError, setMatchError] = useState("")
  
  const handleViewProfile = (tenant: any) => {
    if (!isAuthenticated) {
      onSignIn()
      return
    }
    setSelectedTenant(tenant)
    setShowProfileModal(true)
  }

  const handleMatchClick = (tenant: any) => {
    if (!isAuthenticated) {
      onSignIn()
      return
    }
    // Check if userProperties (which is now 'units' from the state) has any items
    if (userProperties.length === 0) {
      setMatchError(
        "You need to add a unit/property first before you can match with tenants. Go to My Dashboard → My Units to add a property.",
      )
      return
    }
    setMatchingTenant(tenant)
    // Set selectedPropertyId to the first property's id if available, otherwise empty string
    setSelectedPropertyId(userProperties[0]?.id || "")
    setMatchMessage("")
    setShowMatchModal(true)
  }

  const handleSubmitMatch = async () => {
    if (!matchingTenant || !selectedPropertyId) return
    setIsMatching(true)
    try {
      await onCreateMatch(matchingTenant.id, selectedPropertyId, matchMessage)
      setShowMatchModal(false)
      setMatchingTenant(null)
      setMatchMessage("")
      setSelectedPropertyId("")
      // Optionally, show a success toast here
      // showToast("Match request sent successfully!", "success");
    } catch (error: any) {
      setMatchError(error.message || "Failed to create match")
    } finally {
      setIsMatching(false)
    }
  }

  // Filter properties logic is simple for the dropdown
  const propertyOptions = userProperties.map(p => ({
    value: p.id,
    label: p.unit_title || p.address || "Untitled Unit"
  }))

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold text-[#0F2537]">Tenant Directory</h1>
          <p className="text-xs text-slate-600 max-w-2xl">
            Browse on-the-market voucher tenants. Landlords and housing providers can explore publicly; only signed-in
            users with at least one unit can create a match.
          </p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-2 text-xs">
          <a
            href="/dashboard/my-units"
            className="px-3 py-1 rounded-full bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 text-center transition-colors"
          >
            Add a unit to start matching
          </a>
          <a
            href="/dashboard/agent-profile"
            className="px-3 py-1 rounded-full bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] font-semibold text-center transition-colors"
          >
            Become a Preferred Agent
          </a>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Each match notifies the tenant and their preferred agent. This directory is not a public messaging board.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-end text-xs bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
        <Select
          label="Borough"
          value={filters.borough}
          onChange={(e) => setFilters({ ...filters, borough: e.target.value })}
          options={BOROUGHS}
          placeholder="All"
        />
        <Select
          label="Bedrooms"
          value={filters.bedrooms}
          onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
          options={["0", "1", "2", "3", "4", "5+"]}
          placeholder="Any"
        />
        <Select
          label="Voucher type"
          value={filters.voucherType}
          onChange={(e) => setFilters({ ...filters, voucherType: e.target.value })}
          options={VOUCHER_TYPES}
          placeholder="Any"
        />
        <Select
          label="Readiness"
          value={filters.readiness}
          onChange={(e) => setFilters({ ...filters, readiness: e.target.value })}
          options={READINESS_OPTIONS}
          placeholder="Any"
        />
      </div>

      {/* Tenant Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tenants.map((tenant) => (
          <div
            key={tenant.id}
            className="border border-slate-200 rounded-xl p-3 bg-white flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#0F2537] transition-all duration-300 ease-out cursor-pointer"
          >
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm text-slate-900">
                  {tenant.first_name} {tenant.last_initial}.
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0f172a] text-white font-medium">
                  {tenant.voucherType || "Voucher"}
                </span>
              </div>
              <p>
                <span className="font-medium text-slate-800">Borough:</span> {tenant.borough}
              </p>
              <p>
                <span className="font-medium text-slate-800">Bedrooms:</span> {tenant.bedrooms}
              </p>
              <p>
                <span className="font-medium text-slate-800">Readiness:</span> {tenant.readiness || "N/A"}
              </p>
              <p>
                <span className="font-medium text-slate-800">Has Pets:</span> {tenant.has_pets ? "Yes" : "No"}
              </p>
              <p className="text-[11px] text-slate-600 mt-1">
                Preferred agent: <span className="text-slate-900">{tenant.preferred_agent_name || "The House"}</span>
              </p>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                className="flex-1 text-xs px-2 py-1.5 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300 transition-colors duration-200"
                onClick={() => handleViewProfile(tenant)}
              >
                See profile
              </button>
              <button
                className={`flex-1 text-xs px-2 py-1.5 rounded-full font-semibold transition-all duration-200 ${
                  isAuthenticated && userProperties.length > 0
                    ? "bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] hover:shadow-md"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                }`}
                onClick={() => handleMatchClick(tenant)}
                disabled={!isAuthenticated || userProperties.length === 0}
              >
                Match
              </button>
            </div>
          </div>
        ))}

        {tenants.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6 text-slate-300" />
            </div>
            <h3 className="text-sm font-semibold text-[#0F2537] mb-1">No tenants found</h3>
            <p className="text-xs text-slate-500">Try adjusting your filters to see more results.</p>
          </div>
        )}
      </div>

      {/* Tenant Profile Modal */}
      {showProfileModal && selectedTenant && (
        <Modal onClose={() => setShowProfileModal(false)} title="Tenant Profile" size="lg">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-[#0F2537] rounded-full flex items-center justify-center text-white text-xl font-bold">
                {selectedTenant.first_name[0]}
                {selectedTenant.last_initial}
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F2537]">
                  {selectedTenant.first_name} {selectedTenant.last_initial}.
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                    {selectedTenant.voucherType}
                  </span>
                  <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100">
                    {selectedTenant.readiness}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-[#0F2537] uppercase tracking-wider">Housing Needs</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Bedrooms Needed</span>
                      <span className="font-medium text-[#0F2537]">{selectedTenant.bedrooms}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Desired Borough</span>
                      <span className="font-medium text-[#0F2537]">{selectedTenant.borough}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Move-in Date</span>
                      <span className="font-medium text-[#0F2537]">{selectedTenant.desired_move_in_date || "ASAP"}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-[#0F2537] uppercase tracking-wider">Household Info</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">My Pets</span>
                      <span className="font-medium text-[#0F2537]">
                        {selectedTenant.has_pets ? "Yes" : "No"}
                      </span>
                    </div>
                    {selectedTenant.has_pets && (
                       <>
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Service Animal</span>
                            <span className="font-medium text-[#0F2537]">{selectedTenant.pet_is_service_animal ? "Yes" : "No"}</span>
                        </div>
                        {selectedTenant.pet_description && (
                            <div className="text-xs">
                                <span className="block text-slate-500 mb-1">Pet Description</span>
                                <p className="text-slate-700">{selectedTenant.pet_description}</p>
                            </div>
                        )}
                       </>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-[#0F2537] uppercase tracking-wider mb-2">About Me</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl">
                    {selectedTenant.bio || "No bio provided."}
                  </p>
                </div>

                {selectedTenant.move_reasons && selectedTenant.move_reasons.length > 0 && (
                    <div>
                        <h4 className="text-xs font-bold text-[#0F2537] uppercase tracking-wider mb-2">Move Reasons</h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedTenant.move_reasons.map((reason: string, i: number) => (
                                <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] rounded-md border border-slate-200">
                                    {reason}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {selectedTenant.preferred_agent_name && (
                   <div>
                      <h4 className="text-xs font-bold text-[#0F2537] uppercase tracking-wider mb-2">Preferred Agent</h4>
                       <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl">
                          <User className="w-4 h-4 text-[#0F2537]" />
                          <span className="text-xs font-medium text-[#0F2537]">{selectedTenant.preferred_agent_name}</span>
                       </div>
                   </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowProfileModal(false)
                  handleMatchClick(selectedTenant) // Use handleMatchClick to check for properties
                }}
                className="flex-1 py-2.5 bg-[#0F2537] text-white text-xs font-semibold rounded-lg hover:bg-[#1a4a6d] transition-colors shadow-sm"
              >
                Request to Match
              </button>
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-6 py-2.5 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Match Modal */}
      {showMatchModal && matchingTenant && (
        <Modal onClose={() => setShowMatchModal(false)} title={`Match with ${matchingTenant.first_name}`} size="md">
           <div className="space-y-4">
             <div className="bg-slate-50 p-3 rounded-lg flex items-center gap-3">
                 <div className="w-10 h-10 bg-[#0F2537] rounded-full flex items-center justify-center text-white font-bold text-xs">
                     {matchingTenant.first_name[0]}{matchingTenant.last_initial}
                 </div>
                 <div>
                     <p className="text-xs font-bold text-[#0F2537]">{matchingTenant.first_name} {matchingTenant.last_initial}.</p>
                     <p className="text-[10px] text-slate-500">{matchingTenant.voucherType} • {matchingTenant.borough}</p>
                 </div>
             </div>

             <Select
                label="Select Property"
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                options={propertyOptions}
                placeholder="Select a property..."
             />

             <TextArea
                label="Message (Optional)"
                value={matchMessage}
                onChange={(e) => setMatchMessage(e.target.value)}
                placeholder="Hi, I have a unit that matches your criteria..."
                rows={3}
             />

             {matchError && (
                 <Toast type="error" message={matchError} onClose={() => setMatchError("")} />
             )}

             <div className="flex gap-3 pt-2">
                 <button
                    onClick={() => setShowMatchModal(false)}
                    className="flex-1 py-2 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-50"
                 >
                     Cancel
                 </button>
                 <button
                    onClick={handleSubmitMatch}
                    disabled={isMatching || !selectedPropertyId}
                    className="flex-1 py-2 bg-[#0F2537] text-white text-xs font-semibold rounded-lg hover:bg-[#1a4a6d] disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                     {isMatching ? "Sending..." : "Send Match Request"}
                 </button>
             </div>
           </div>
        </Modal>
      )}

      {/* Error Toast for Match Flow */}
      {matchError && !showMatchModal && (
          <Toast type="error" message={matchError} onClose={() => setMatchError("")} />
      )}
    </div>
  )
}
