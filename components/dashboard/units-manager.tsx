"use client"

import { useState } from "react"
import { PlusCircle, Building2, Settings, X } from "lucide-react"
import { useProperties } from "@/lib/hooks/use-properties"
import { useConfirm } from "@/lib/hooks/use-confirm"
import { PropertyForm } from "@/components/forms/property-form"
import type { Property as UnitType } from "@/lib/types/database"

interface UnitsManagerProps {
  showToast: (msg: string, type?: "success" | "error" | "info") => void
}

export function UnitsManager({ showToast }: UnitsManagerProps) {
  const { properties: units, deleteProperty } = useProperties()
  const { confirm: showConfirm } = useConfirm()
  const [showForm, setShowForm] = useState(false)
  const [editingProperty, setEditingProperty] = useState<UnitType | null>(null)

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      "Delete Unit",
      "Are you sure you want to delete this unit? This action cannot be undone."
    )
    if (confirmed) {
      try {
        await deleteProperty(id)
        showToast("Unit deleted successfully")
      } catch (error) {
        showToast("Failed to delete unit", "error")
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {!showForm ? (
        <>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">My Units</h2>
              <p className="text-sm text-slate-600">Manage your property listings</p>
            </div>
            {units.length > 0 && (
              <button
                onClick={() => {
                  setEditingProperty(null)
                  setShowForm(true)
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#0F2537] text-white text-sm font-medium rounded-lg hover:bg-[#0A1A28] transition-colors shadow-sm cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Add Unit
              </button>
            )}
          </div>

          {units.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                <Building2 className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No Units Yet</h3>
              <p className="text-sm text-slate-600 mb-6">Add your first property listing to get started</p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F2537] text-white text-sm font-medium rounded-lg hover:bg-[#0A1A28] transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Add Your First Unit
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {units.map((unit: UnitType) => (
                <div key={unit.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 mb-1 truncate">{unit.unit_title || unit.address}</h3>
                      <p className="text-sm text-slate-600 truncate">{unit.address}</p>
                      {unit.zipcode && (
                        <p className="text-xs text-slate-500 mt-1">ZIP: {unit.zipcode}</p>
                      )}
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => {
                          setEditingProperty(unit)
                          setShowForm(true)
                        }}
                        className="p-2 text-slate-400 hover:text-[#0F2537] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Edit unit"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(unit.id)} 
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete unit"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-medium">
                      {unit.bedrooms === 0 ? 'Studio' : `${unit.bedrooms} BR`}
                    </span>
                    {unit.approximate_rent && (
                      <span className="inline-flex items-center px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md font-medium">
                        ${unit.approximate_rent.toLocaleString()}/mo
                      </span>
                    )}
                    {unit.available_date && (
                      <span className="inline-flex items-center px-2.5 py-1 bg-green-50 text-green-700 rounded-md text-xs">
                        Available {new Date(unit.available_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{editingProperty ? "Edit Unit" : "Add New Unit"}</h3>
              <p className="text-sm text-slate-600 mt-1">Fill in the details below</p>
            </div>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingProperty(null)
              }}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <PropertyForm
            editingProperty={editingProperty || undefined}
            onSuccess={() => {
              setShowForm(false)
              setEditingProperty(null)
              showToast("Unit saved successfully")
            }}
            onCancel={() => {
              setShowForm(false)
              setEditingProperty(null)
            }}
            onShowToast={(msg) => showToast(msg)}
          />
        </div>
      )}
    </div>
  )
}
