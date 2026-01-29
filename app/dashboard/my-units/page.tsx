"use client"

import { UnitsManager } from "@/components/dashboard/units-manager"

export default function MyUnitsPage() {
  const showToast = (msg: string, type: any = "info") => {
      console.log("Toast:", msg, type)
  }

  return (
    <div className="p-6">
        <UnitsManager showToast={showToast} />
    </div>
  )
}
