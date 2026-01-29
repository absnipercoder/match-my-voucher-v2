"use client"

import { useState, useEffect } from "react"
import { InboxTab } from "@/components/dashboard/inbox-tab"
import { useHousingProfile } from "@/lib/hooks/use-housing-profile"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { useProperties } from "@/lib/hooks/use-properties"

export default function InboxPage() {
  const { hasProfile: isTenant } = useHousingProfile()
  const { hasProfile: isAgent } = useAgentProfile()
  const { properties } = useProperties()
  const isLandlord = properties && properties.length > 0

  // Determine available roles
  const availableRoles: string[] = []
  if (isTenant) availableRoles.push("tenant")
  if (isLandlord) availableRoles.push("landlord")
  if (isAgent) availableRoles.push("agent")

  // Set default view role based on available roles
  const [inboxViewRole, setInboxViewRole] = useState<string>("")

  useEffect(() => {
    if (!inboxViewRole && availableRoles.length > 0) {
      // Priority: Agent -> Landlord -> Tenant
      if (availableRoles.includes("agent")) setInboxViewRole("agent")
      else if (availableRoles.includes("landlord")) setInboxViewRole("landlord")
      else if (availableRoles.includes("tenant")) setInboxViewRole("tenant")
    }
  }, [availableRoles, inboxViewRole])

  return (
    <InboxTab
      inboxViewRole={inboxViewRole}
      setInboxViewRole={setInboxViewRole}
      availableRoles={availableRoles}
    />
  )
}
