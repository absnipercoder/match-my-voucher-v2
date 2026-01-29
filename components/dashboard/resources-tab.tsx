"use client"

import { FileText, Shield, Search, Users } from "lucide-react"

export function ResourcesTab() {
  const resources = [
    {
      title: "Understanding Section 8",
      description: "A comprehensive guide to the Housing Choice Voucher program.",
      icon: FileText,
    },
    {
      title: "Tenant Rights in NYC",
      description: "Know your rights as a voucher holder in New York City.",
      icon: Shield,
    },
    {
      title: "Tips for Apartment Hunting",
      description: "Strategies to find voucher-friendly housing faster.",
      icon: Search,
    },
    {
      title: "Working with Agents",
      description: "How to effectively communicate with real estate agents.",
      icon: Users,
    },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-[#0F2537] mb-1">Resources</h1>
        <p className="text-xs text-slate-600">Helpful guides and information for voucher holders.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {resources.map((resource, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#E7ECED] rounded-lg flex items-center justify-center flex-shrink-0">
                <resource.icon className="w-5 h-5 text-[#0F2537]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F2537] mb-1">{resource.title}</h3>
                <p className="text-xs text-slate-600">{resource.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
