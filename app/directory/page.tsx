"use client"

import { useState } from "react"
import { DirectoryTab } from "@/components/dashboard/directory-tab"
import { useAuth } from "@/lib/hooks/use-auth"
import { useProperties } from "@/lib/hooks/use-properties"
import { useTenantDirectory } from "@/lib/hooks/use-tenant-directory"
import { useMatches } from "@/lib/hooks/use-matches"

export default function DirectoryPage() {
  const { user, isAuthenticated } = useAuth()
  const { properties: units } = useProperties()
  const { createMatch } = useMatches()
  
  const [directorySearch, setDirectorySearch] = useState("")
  const [directoryFilters, setDirectoryFilters] = useState({
    borough: "",
    voucherType: "",
    bedrooms: "",
    readiness: "",
  })
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

  // Fetch tenant directory with filters
  const { tenants, isLoading } = useTenantDirectory({
    borough: directoryFilters.borough || undefined,
    voucher_type: directoryFilters.voucherType || undefined,
    bedrooms: directoryFilters.bedrooms ? Number(directoryFilters.bedrooms) : undefined,
    readiness: directoryFilters.readiness || undefined,
  })

  // Filter by search term (client-side)
  const filteredTenants = tenants.filter((tenant) => {
    if (!directorySearch) return true
    const searchLower = directorySearch.toLowerCase()
    return (
      tenant.display_name?.toLowerCase().includes(searchLower) ||
      tenant.borough?.toLowerCase().includes(searchLower) ||
      tenant.voucher_type?.toLowerCase().includes(searchLower)
    )
  })

  // Handle match creation
  const handleCreateMatch = async (housingProfileId: string, propertyId: string, message?: string) => {
    try {
      await createMatch({
        housing_profile_id: housingProfileId,
        property_id: propertyId,
        landlord_message: message || undefined,
      })
      
      setToast({ message: "Match request sent successfully!", type: "success" })
      setTimeout(() => setToast(null), 3000)
    } catch (error: any) {
      throw new Error(error.message || "Failed to create match")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-slate-600">Loading directory...</div>
      </div>
    )
  }

  return (
    <>
      <DirectoryTab
        search={directorySearch}
        setSearch={setDirectorySearch}
        filters={directoryFilters}
        setFilters={setDirectoryFilters}
        tenants={filteredTenants}
        isAuthenticated={isAuthenticated}
        userProperties={units}
        onSignIn={() => window.location.href = "/?auth=signin"}
        onCreateMatch={handleCreateMatch}
      />
      
      {/* Success Toast */}
      {toast && toast.type === "success" && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-50">
          {toast.message}
        </div>
      )}
    </>
  )
}
