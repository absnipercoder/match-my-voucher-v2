"use client"

import type React from "react"
import { useMemo, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useHousingProfile } from "@/lib/hooks/use-housing-profile"
import { useLookupData } from "@/lib/hooks/use-lookup-data"
import { useAgentDirectory } from "@/lib/hooks/use-agent-directory"
import { useAuth } from "@/lib/hooks/use-auth"
import { useConfirm } from "@/lib/hooks/use-confirm"
import type { HousingProfileInput } from "@/lib/types/database"
import { formatPhoneNumber } from "@/lib/utils/validation"
import { Loader, PageLoader } from "@/components/ui/loader"

// --- Types ---

type VoucherType = "Section 8" | "CityFHEPS" | "FHEPS" | "HASA" | "Other"

type FormState = {
  firstName: string
  lastInitial: string
  email: string
  phone: string
  voucherType: string // Using ID if possible, or string
  issuingAgency: string
  voucherStatus: string
  monthlyVoucherAmount: string
  bedroomSize: string
  householdSize: string
  moveInWindow: string
  timingFlex: string
  movingReasons: string[]
  aboutYourself: string
  zipCodes: string[]
  boroughs: string[]
  hasPets: "No" | "Yes" | ""
  petType: string
  isServiceAnimal: "No" | "Yes" | ""
  hasServiceDocumentation: "No" | "Yes" | ""
  accommodationNeeded: "No" | "Yes" | ""
  agentAssignment: string // "Assigned automatically" or Agent ID
  visibilityOn: boolean
  consent: boolean
  certifyAccuracy: boolean
  certifyNotApplication: boolean
}

const NYC_ZIPS = new Set([
  "10451", "10452", "10453", "10454", "10455", "10456", "10457", "10458", "10459", "10460", "10461", "10462", "10463", "10464", "10465", "10466", "10467", "10468", "10469", "10470", "10471", "10472", "10473", "10474", "10475",
  "10001", "10002", "10003", "10004", "10005", "10006", "10007", "10009", "10010", "10011", "10012", "10013", "10014", "10016", "10017", "10018", "10019", "10020", "10021", "10022", "10023", "10024", "10025", "10026", "10027", "10028", "10029", "10030", "10031", "10032", "10033", "10034", "10035", "10036", "10037", "10038", "10039", "10040",
  "11201", "11203", "11204", "11205", "11206", "11207", "11208", "11209", "11210", "11211", "11212", "11213", "11214", "11215", "11216", "11217", "11218", "11219", "11220", "11221", "11222", "11223", "11224", "11225", "11226", "11228", "11229", "11230", "11231", "11232", "11233", "11234", "11235", "11236", "11237", "11238", "11239",
  "11101", "11102", "11103", "11104", "11105", "11106", "11354", "11355", "11356", "11357", "11358", "11359", "11360", "11361", "11362", "11363", "11364", "11365", "11366", "11367", "11368", "11369", "11370", "11371", "11372", "11373", "11374", "11375", "11377", "11378", "11379", "11385", "11411", "11412", "11413", "11414", "11415", "11416", "11417", "11418", "11419", "11420", "11421", "11422", "11423", "11426", "11427", "11428", "11429", "11430", "11432", "11433", "11434", "11435", "11436",
  "10301", "10302", "10303", "10304", "10305", "10306", "10307", "10308", "10309", "10310", "10311", "10312", "10313", "10314",
])

const defaultForm: FormState = {
  firstName: "",
  lastInitial: "",
  email: "",
  phone: "",
  voucherType: "",
  issuingAgency: "",
  voucherStatus: "",
  monthlyVoucherAmount: "",
  bedroomSize: "",
  householdSize: "",
  moveInWindow: "",
  timingFlex: "",
  movingReasons: [],
  aboutYourself: "",
  zipCodes: [],
  boroughs: [],
  hasPets: "",
  petType: "",
  isServiceAnimal: "",
  hasServiceDocumentation: "",
  accommodationNeeded: "",
  agentAssignment: "Assigned automatically",
  visibilityOn: true,
  consent: false,
  certifyAccuracy: false,
  certifyNotApplication: false,
}

type ScreenId =
  | "home"
  | "consent"
  | "identity"
  | "contact"
  | "voucher"
  | "household"
  | "timing"
  | "location"
  | "pets"
  | "accommodation"
  | "agent"
  | "visibility"
  | "review"
  | "success"

const ORDER: ScreenId[] = [
  "home",
  "consent",
  "identity",
  "contact",
  "voucher",
  "household",
  "timing",
  "location",
  "pets",
  "accommodation",
  "agent",
  "visibility",
  "review",
  "success",
]

// --- Helper Functions ---

function digitsOnly(s: string) {
  let out = ""
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c >= "0" && c <= "9") out += c
  }
  return out
}

function isEmail(v: string) {
  const s = v.trim()
  const at = s.indexOf("@")
  const dot = s.lastIndexOf(".")
  return at > 0 && dot > at + 1 && dot < s.length - 1
}

function normalizePhone(v: string) {
  return formatPhoneNumber(v)
}

function formatZipInput(v: string) {
  return digitsOnly(v).slice(0, 5)
}

function isEqual(a: any, b: any) {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    const sA = [...a].sort()
    const sB = [...b].sort()
    return sA.every((v, i) => v === sB[i])
  }
  return false
}

function isFormDirty(current: FormState, saved: FormState) {
  return (Object.keys(current) as Array<keyof FormState>).some((k) => !isEqual(current[k], saved[k]))
}

// --- Components ---

function Pill({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-2 rounded-full text-sm border bg-white text-slate-900 border-slate-300 hover:bg-slate-50 transition"
    >
      {label}
    </button>
  )
}

function Badge({ children }: { children: React.ReactNode }) {
  if (!children || children === "—") return null
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs bg-white border border-slate-300 text-slate-900 font-medium">
      {children}
    </span>
  )
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-end justify-between">
      <div className="text-sm font-medium text-slate-900">{children}</div>
      {hint ? <div className="text-xs text-slate-600">{hint}</div> : null}
    </div>
  )
}

function Input({
  value,
  onChange,
  placeholder,
  inputMode,
  error,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  error?: string
}) {
  return (
    <div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className={cn(
          "w-full px-4 py-3 rounded-2xl bg-white border text-slate-900 placeholder:text-slate-400 outline-none",
          error ? "border-rose-500" : "border-slate-300 focus:border-slate-400",
        )}
      />
      {error ? <div className="mt-2 text-sm text-rose-600">{error}</div> : null}
    </div>
  )
}

function Select({
  value,
  onChange,
  options,
  placeholder,
  error,
  labels 
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder?: string
  error?: string
  labels?: Record<string, string> // Map value to display label
}) {
  return (
    <div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full px-4 py-3 rounded-2xl bg-white border text-slate-900 outline-none select-custom", // Added select-custom for potential CSS fixes, though standard select
          error ? "border-rose-500" : "border-slate-300 focus:border-slate-400",
        )}
      >
        <option value="" className="bg-white">
          {placeholder ?? "Select"}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-white">
            {labels ? labels[opt] : opt}
          </option>
        ))}
      </select>
      {error ? <div className="mt-2 text-sm text-rose-600">{error}</div> : null}
    </div>
  )
}

function Toggle({
  on,
  setOn,
  label,
  description,
}: {
  on: boolean
  setOn: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <button
      onClick={() => setOn(!on)}
      className="w-full text-left p-4 rounded-2xl bg-white border border-slate-300 hover:border-slate-400 transition"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-slate-900">{label}</div>
          {description ? <div className="text-xs text-slate-600 mt-1">{description}</div> : null}
        </div>
        <div className={cn("w-14 h-8 rounded-full p-1 transition", on ? "bg-emerald-500" : "bg-slate-300")}>
          <div
            className={cn("w-6 h-6 rounded-full bg-white transition shadow-sm", on ? "translate-x-6" : "translate-x-0")}
          />
        </div>
      </div>
    </button>
  )
}

function Divider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="h-px bg-slate-300 flex-1" />
      {label ? <div className="text-xs text-slate-500">{label}</div> : null}
      <div className="h-px bg-slate-300 flex-1" />
    </div>
  )
}

function Modal({
  open,
  title,
  body,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: {
  open: boolean
  title: string
  body: string
  primaryLabel: string
  secondaryLabel?: string
  onPrimary: () => void
  onSecondary?: () => void
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative w-[92vw] max-w-md rounded-3xl border border-slate-300 bg-white p-5 shadow-2xl">
         <div className="text-base font-semibold text-slate-900">{title}</div>
         <div className="mt-2 text-sm text-slate-700 leading-relaxed">{body}</div>
         <div className="mt-5 flex gap-3">
           {secondaryLabel ? (
             <button
               onClick={onSecondary}
               className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50"
             >
               {secondaryLabel}
             </button>
           ) : null}
           <button
             onClick={onPrimary}
             className="flex-1 px-4 py-3 rounded-2xl bg-slate-900 text-white font-medium hover:bg-slate-800"
           >
             {primaryLabel}
           </button>
         </div>
      </div>
    </div>
  )
}

function Toast({ msg }: { msg: string }) {
  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 flex justify-center animate-in fade-in slide-in-from-bottom-2">
      <div className="px-6 py-3 rounded-2xl bg-slate-900 text-white shadow-xl text-sm font-medium">{msg}</div>
    </div>
  )
}

function TopBar({ title, stepLabel, onReset }: { title: string; stepLabel?: string; onReset?: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-slate-900 font-semibold">{title}</div>
        {stepLabel ? <div className="text-xs text-slate-600 mt-0.5">{stepLabel}</div> : null}
      </div>
      {onReset && (
        <button
          onClick={onReset}
          className="px-3 py-2 rounded-full text-sm border border-slate-300 text-slate-700 hover:bg-slate-50"
        >
          Reset
        </button>
      )}
    </div>
  )
}

function TenantCard({ f, onVisibilityToggle, voucherTypes, boroughs, moveReasons }: { f: FormState; onVisibilityToggle?: (visible: boolean) => void; voucherTypes?: any[]; boroughs?: any[]; moveReasons?: any[] }) {
  const bedroom = f.bedroomSize ? (f.bedroomSize === "0" ? "Studio" : `${f.bedroomSize} Bedroom${f.bedroomSize !== '1' ? 's' : ''}`) : "—"
  
  // Resolve voucher name if we have the list
  const voucherName = voucherTypes?.find((v:any) => v.id === f.voucherType)?.name || f.voucherType || "—"
  
  const moveIn = f.moveInWindow || "—"
  const zips = f.zipCodes.length ? f.zipCodes.join(", ") : "—"
  const boroughNames = boroughs 
    ? f.boroughs.map(id => boroughs.find(b => b.id === id)?.name || id).join(", ")
    : f.boroughs.join(", ")
  
  const household = f.householdSize ? `${f.householdSize} people` : "—"
  
  const petsText = f.hasPets === "Yes" 
    ? (f.petType ? `Yes (${f.petType})` : "Yes") 
    : (f.hasPets === "No" ? "No" : "—")
    
  const serviceAnimal = f.isServiceAnimal === "Yes" ? "Yes" : f.isServiceAnimal === "No" ? "No" : "—"

  return (
    <div className="rounded-3xl border border-slate-300 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-base font-semibold text-slate-900">
            {f.firstName
              ? `${f.firstName} ${f.lastInitial ? f.lastInitial.charAt(0).toUpperCase() + "." : ""}`
              : "Tenant Profile"}
          </div>
          <div className="text-xs text-slate-600 mt-1">Directory profile (visibility-only)</div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Badge>{voucherName}</Badge>
          <Badge>{bedroom}</Badge>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Move-in</div>
          <div className="text-sm text-slate-900 mt-1">{moveIn}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Household</div>
          <div className="text-sm text-slate-900 mt-1">{household}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 col-span-2">
          <div className="text-[11px] text-slate-600">Preferred zip code(s)</div>
          <div className="text-sm text-slate-900 mt-1">{zips}</div>
        </div>
        {f.boroughs.length > 0 && (
             <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 col-span-2">
                <div className="text-[11px] text-slate-600">Preferred Boroughs</div>
                <div className="text-sm text-slate-900 mt-1">{boroughNames}</div>
            </div>
        )}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Pets</div>
          <div className="text-sm text-slate-900 mt-1">{petsText}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Service Animal</div>
          <div className="text-sm text-slate-900 mt-1">{serviceAnimal}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Voucher status</div>
          <div className="text-sm text-slate-900 mt-1">{f.voucherStatus || "—"}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[11px] text-slate-600">Voucher amount</div>
          <div className="text-sm text-slate-900 mt-1">{f.monthlyVoucherAmount ? `$${f.monthlyVoucherAmount}` : "—"}</div>
        </div>
      </div>
      
      {/* Compliance Note in Preview */}
      <div className="mt-4 text-[10px] text-slate-400 leading-tight">
          Info is verified by agent before lease.
      </div>

      {f.movingReasons.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] text-slate-600">Why move?</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {f.movingReasons.map((rId) => {
              const label = moveReasons?.find(mr => mr.id === rId)?.title || rId
              return <Badge key={rId}>{label}</Badge> 
            })}
          </div>
        </div>
      )}

      {f.aboutYourself && (
        <div className="mt-4">
          <div className="text-[11px] text-slate-600">About</div>
          <div className="text-sm text-slate-900 mt-1 line-clamp-3">{f.aboutYourself}</div>
        </div>
      )}

      <div className="mt-4 text-xs text-slate-600 leading-relaxed">
        Contact details are hidden until a match occurs. Matches are routed through an agent.
      </div>

      {onVisibilityToggle && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <button
            onClick={() => onVisibilityToggle(!f.visibilityOn)}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-300 hover:border-slate-400 transition"
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-12 h-7 rounded-full p-1 transition",
                  f.visibilityOn ? "bg-emerald-500" : "bg-slate-300",
                )}
              >
                <div
                  className={cn(
                    "w-5 h-5 rounded-full bg-white transition shadow-sm",
                    f.visibilityOn ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-900">
                  {f.visibilityOn ? "Profile Visible" : "Profile Hidden"}
                </div>
                <div className="text-xs text-slate-600">
                  {f.visibilityOn ? "Landlords can see your profile" : "Hidden from search"}
                </div>
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  )
}

const ComplianceNote = ({ disclaimer }: { disclaimer?: string }) => (
  <div className="mt-6 space-y-2">
    {disclaimer && <div className="text-xs text-slate-600 leading-relaxed">{disclaimer}</div>}
    <div className="text-xs text-slate-500 leading-relaxed">
      <strong>Compliance note:</strong> Screening questions avoid (income, employment, credit, criminal history,
      height/weight, immigration, or familial details).
    </div>
  </div>
)

// --- Main Page Component ---

export default function HousingProfilePage() {
  const router = useRouter()
  const { user } = useAuth()
  const { profile, moveReasonIds, hasProfile, createProfile, updateProfile, toggleVisibility, isLoading: isProfileLoading } = useHousingProfile()
  const { voucherTypes, moveReasons, boroughs, isLoading: isLookupLoading } = useLookupData()
  const { searchAgent } = useAgentDirectory(false)
  const { confirm: showConfirm } = useConfirm()

  const [screen, setScreen] = useState<ScreenId>("home")
  const [form, setForm] = useState<FormState>({ ...defaultForm })
  const [lastSavedForm, setLastSavedForm] = useState<FormState>({ ...defaultForm })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toast, setToast] = useState<string>("")
  const [zipDraft, setZipDraft] = useState<string>("")
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [agentSearchQuery, setAgentSearchQuery] = useState("")
  const [isSearchingAgent, setIsSearchingAgent] = useState(false)
  const [agentSearchError, setAgentSearchError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  // Initialize with profile data
  useEffect(() => {
    if (profile) {
      // Map DB readiness to UI options
      const readinessMap: Record<string, string> = {
         "Ready now": "Immediately",
         "30 days": "Within 30 days",
         "60+ days": "30–60 days"
      }
      
      const uiMoveIn = readinessMap[profile.readiness as string] || profile.readiness || ""

      const initialForm: FormState = {
        firstName: profile.first_name || "",
        lastInitial: profile.last_name || "",
        email: profile.email || user?.email || "",
        phone: profile.phone || "",
        voucherType: profile.voucher_type_id || "",
        issuingAgency: "", 
        voucherStatus: profile.voucher_status || "",
        monthlyVoucherAmount: profile.monthly_voucher_amount?.toString() || "",
        bedroomSize: profile.bedrooms?.toString() || "",
        householdSize: profile.household_size?.toString() || "",
        moveInWindow: uiMoveIn,
        timingFlex: profile.timing_flexibility || "",
        movingReasons: moveReasonIds || [], 
        aboutYourself: profile.bio || "",
        zipCodes: profile.zip_codes || [],
        boroughs: profile.boroughs || [],
        hasPets: profile.has_pets ? "Yes" : "No",
        petType: profile.pet_description || "",
        isServiceAnimal: profile.pet_is_service_animal ? "Yes" : "No",
        hasServiceDocumentation: profile.pet_has_documentation ? "Yes" : "No",
        accommodationNeeded: profile.accommodation ? "Yes" : "No", 
        agentAssignment: profile.has_agent_in_house ? "Assigned automatically" : (profile.preferred_agent_id || ""),
        visibilityOn: profile.is_visible ?? true,
        consent: profile.consent ?? false,
        certifyAccuracy: profile.certify_accuracy ?? false,
        certifyNotApplication: profile.certify_not_application ?? false,
      }

      setForm(initialForm)
      setLastSavedForm(initialForm)
      
      // Load selected agent if exists
      // GUARD: Only search if we have an ID, we haven't loaded it yet (or loaded a different one), and we aren't currently searching
      if (profile.preferred_agent_id && !profile.has_agent_in_house && (!selectedAgent || selectedAgent.id !== profile.preferred_agent_id)) {
        // Use getAgent to fetch by UUID (not searchAgent which expects friendly ID)
        import('@/lib/supabase/client').then(({ getSupabaseBrowserClient }) => {
          const supabase = getSupabaseBrowserClient()
          if (!supabase) return
          
          supabase
            .from('agent_profiles')
            .select('*')
            .eq('id', profile.preferred_agent_id)
            .single()
            .then(({ data, error }: { data: any; error: any }) => {
              if (data) {
                // Construct agent object compatible with directory format
                const agent = {
                  id: data.id,
                  agent_id: data.agent_id,
                  name: `${data.first_name} ${data.last_name}`,
                  first_name: data.first_name,
                  last_name: data.last_name,
                  bio: data.bio,
                  is_active: data.is_active
                }
                setSelectedAgent(agent)
                setAgentSearchQuery(data.agent_id)
              }
            })
        })
      }
    } else if (user?.email) {
      setForm(prev => ({ ...prev, email: user.email! }))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.updated_at, user?.id, JSON.stringify(moveReasonIds)]) // Dependencies stabilized


  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const stepIndex = ORDER.indexOf(screen)
  const stepLabel = useMemo(() => {
    if (screen === "home") return ""
    if (screen === "success") return "Completed"
    const total = ORDER.length - 2
    const current = Math.max(1, stepIndex)
    return `Step ${current} of ${total}`
  }, [screen, stepIndex])

  async function resetAll() {
    const confirmed = await showConfirm(
      "Reset Changes",
      "Are you sure you want to reset all current changes? This action cannot be undone."
    )
    if (confirmed) {
        // Reload from profile if exists, else default components
        if (profile) {
            router.refresh() // Simplest way to reload hook data
        } else {
            setForm({ ...defaultForm })
            setLastSavedForm({ ...defaultForm })
        }
        setScreen("home")
        setErrors({})
        setToast("Form reset.")
        setTimeout(() => setToast(""), 1200)
    }
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((p) => ({ ...p, [key]: value }))
    setErrors((e) => {
      const copy: Record<string, string> = { ...e }
      delete copy[String(key)]
      return copy
    })
  }

  // --- Actions ---

  async function handleAgentSearch() {
    if (!agentSearchQuery.trim()) return
    setIsSearchingAgent(true)
    setAgentSearchError("")
    try {
        const agent = await searchAgent(agentSearchQuery.trim())
        if (agent) {
            setSelectedAgent(agent)
            set("agentAssignment", agent.id) // This assumes DB uses UUID. If UI uses internal logic, we adjust.
            // Note: form.agentAssignment stores the VALUE we want to save (ID).
        } else {
            setAgentSearchError("Agent not found.")
        }
    } catch {
        setAgentSearchError("Error searching agent.")
    } finally {
        setIsSearchingAgent(false)
    }
  }

  function addZip() {
    const z = formatZipInput(zipDraft)
    if (!z) return
    if (!NYC_ZIPS.has(z)) {
      setErrors((p) => ({
        ...p,
        zipDraft: "This zip code is not currently supported. Matching is available for NYC zip codes only.",
      }))
      return
    }
    if (form.zipCodes.includes(z)) {
      setErrors((p) => ({ ...p, zipDraft: "You already added that zip code." }))
      return
    }
    setForm((p) => ({ ...p, zipCodes: [...p.zipCodes, z] }))
    setZipDraft("")
    setErrors((p) => {
      const copy: Record<string, string> = { ...p }
      delete copy.zipDraft
      delete copy.zipCodes
      return copy
    })
  }

  function removeZip(z: string) {
    setForm((p) => ({ ...p, zipCodes: p.zipCodes.filter((x) => x !== z) }))
  }

  function back() {
    const prev = ORDER[Math.max(stepIndex - 1, 0)]
    setErrors({})
    if (prev) setScreen(prev)
  }

  async function saveData(silent = false) {
     setIsSaving(true)
     try {
       // Map UI values to DB values
       const moveInMap: Record<string, string> = {
         "Immediately": "Ready now",
         "Within 30 days": "30 days",
         "30–60 days": "60+ days",
         "Flexible": "60+ days" // Fallback or map to specific if available
       }
       
       const dbReadiness = moveInMap[form.moveInWindow] || form.moveInWindow

       const input: HousingProfileInput = {
        first_name: form.firstName,
        last_name: form.lastInitial, 
        email: form.email,
        phone: form.phone,
        voucher_type_id: form.voucherType || null,
        voucher_status: form.voucherStatus,
        monthly_voucher_amount: parseFloat(form.monthlyVoucherAmount.replace(/[^0-9.]/g, '')) || 0,
        bedrooms: parseInt(form.bedroomSize) || 0,
        household_size: parseInt(form.householdSize) || 1,
        readiness: dbReadiness as any,
        desired_move_in_date: null,
        timing_flexibility: form.timingFlex || null,
        move_reason_ids: form.movingReasons,
        bio: form.aboutYourself,
        zip_codes: form.zipCodes,
        boroughs: form.boroughs,
        has_pets: form.hasPets === "Yes",
        pet_description: form.petType,
        pet_is_service_animal: form.isServiceAnimal === "Yes",
        pet_has_documentation: form.hasServiceDocumentation === "Yes",
        accommodation: form.accommodationNeeded === "Yes" ? "Yes" : null,
        has_agent_in_house: form.agentAssignment === "Assigned automatically",
        preferred_agent_id: form.agentAssignment !== "Assigned automatically" ? form.agentAssignment : null,
        is_visible: form.visibilityOn,
        consent: form.consent,
        certify_accuracy: form.certifyAccuracy,
        certify_not_application: form.certifyNotApplication,
      } as any 

      if (hasProfile) {
        const { error } = await updateProfile(input) as any
        if (error) throw error
        setToast("Profile updated successfully.")
      } else {
        const { error } = await createProfile(input) as any
        if (error) throw error
        if (!silent) setToast("Profile created successfully.")
      }
      return true
     } catch (err: any) {
       console.error("Save error:", err)
       if (!silent) setToast(`Error: ${err.message || "Failed to save profile"}`)
       return false
     } finally {
       setIsSaving(false)
     }
  }

  async function next() {
    const e: Record<string, string> = {}

    // --- Validation Logic ---
    if (screen === "consent") {
      if (!form.consent) e.consent = "You must accept the terms to continue."
    }
    if (screen === "identity") {
      if (!form.firstName.trim()) e.firstName = "First name is required."
      if (!form.lastInitial.trim()) e.lastInitial = "Last initial is required."
    }
    if (screen === "contact") {
      if (!form.email.trim()) e.email = "Email is required."
      else if (!isEmail(form.email)) e.email = "Please enter a valid email address."
      const d = digitsOnly(form.phone)
      if (!form.phone.trim()) e.phone = "Phone number is required."
      else if (d.length < 10) e.phone = "Please enter a valid 10-digit phone number."
    }
    if (screen === "voucher") {
      if (!form.voucherType) e.voucherType = "Please select a voucher type."
      if (!form.voucherStatus) e.voucherStatus = "Please select a voucher status."
      if (!form.monthlyVoucherAmount) e.monthlyVoucherAmount = "Please enter the voucher amount."
    }
    if (screen === "household") {
      if (!form.bedroomSize) e.bedroomSize = "Please select a bedroom size."
      const hh = Number(form.householdSize || "0")
      if (!form.householdSize.trim()) e.householdSize = "Household size is required."
      else if (!Number.isFinite(hh) || hh <= 0) e.householdSize = "Please enter a valid number greater than 0."
    }
    if (screen === "timing") {
      if (!form.moveInWindow) e.moveInWindow = "Please select a move-in preference."
    }
    if (screen === "location") {
      if (!form.zipCodes.length && !form.boroughs.length) e.location = "Please select at least one borough or zip code."
    }
    if (screen === "agent") {
      if (!form.agentAssignment) e.agentAssignment = "Please select an agent preference."
      if (form.agentAssignment !== "Assigned automatically" && !selectedAgent) {
          e.agentAssignment = "Please search and select your agent."
      }
    }
    if (screen === "review") {
      if (!form.certifyAccuracy) e.certifyAccuracy = "You must certify the accuracy of this information."
      if (!form.certifyNotApplication) e.certifyNotApplication = "You must verify understanding that this is not an application."
      if (!form.visibilityOn) {
        setModalOpen(true)
        setErrors(e)
        return
      }
    }

    setErrors(e)
    if (Object.keys(e).length) return

    // --- Navigation Logic ---
    if (screen === "home") {
      setScreen("consent")
      return
    }
    


    // If reviewing and valid, SUBMIT
    if (screen === "review") {
        const success = await saveData()
        if (success) {
            setScreen("success")
        }
        return
    }

    const nextScreen = ORDER[Math.min(stepIndex + 1, ORDER.length - 1)]
    if (nextScreen) setScreen(nextScreen)
  }

  // --- Render ---

  // --- Render ---

  if (isProfileLoading || isLookupLoading) return <PageLoader />

  // Prepare options for Selects
  const voucherOptions = voucherTypes.map(v => v.id)
  const voucherLabels = voucherTypes.reduce((acc, v) => ({...acc, [v.id]: v.name}), {} as Record<string, string>)

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <TopBar
          title="MatchMyVoucher"
          stepLabel={screen === "home" ? "Tenant directory profile" : stepLabel}
          onReset={!hasProfile ? resetAll : undefined}
        />

        <div className="mt-6 lg:flex lg:gap-6 lg:items-start">
          <div className="flex-1 lg:max-w-[720px]">
            
            {screen === "home" && (
              <div className="space-y-6">
                <div className="rounded-[32px] border border-slate-300 bg-white p-8 shadow-sm">
                  <div className="text-2xl font-bold text-slate-900">Welcome to MatchMyVoucher</div>
                  <div className="mt-3 text-slate-700 leading-relaxed">
                    Create a tenant profile to connect with landlords and housing agents who accept vouchers.
                  </div>
                  {/* ... Feature list ... */}
                   <div className="mt-6 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-sm">✓</div>
                      <div>
                        <div className="font-medium text-slate-900">Visibility-only profile</div>
                        <div className="text-sm text-slate-600 mt-1">Your contact info stays private until a match is confirmed</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-sm">✓</div>
                      <div>
                        <div className="font-medium text-slate-900">Agent-assisted matching</div>
                        <div className="text-sm text-slate-600 mt-1">Get connected with agents who specialize in voucher housing</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-sm">✓</div>
                      <div>
                        <div className="font-medium text-slate-900">No application commitment</div>
                        <div className="text-sm text-slate-600 mt-1">This is not a housing application — just a discovery tool</div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={next}
                    className="mt-6 w-full px-6 py-4 rounded-2xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
                  >
                    {hasProfile ? "Edit Your Profile" : "Create Your Profile"}
                  </button>
                </div>
              </div>
            )}

            {screen === "consent" && (
              <div className="space-y-6">
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                  <div className="text-xl font-bold text-slate-900">Important — Please Read</div>
                  <div className="mt-4 text-sm text-slate-700 leading-relaxed space-y-3">
                    <p>
                        <strong className="text-slate-900">This is NOT a housing application.</strong> Creating a visibility profile does not guarantee housing and does not replace the traditional application process.
                    </p>
                    <p>Your profile will be visible to landlords and agents in the MatchMyVoucher directory. Only basic information is shared. Your contact details remain private until you confirm a match.</p>
                    <p>Landlords and agents who view your profile may reach out to you through an assigned agent. You are under no obligation to move forward.</p>
                  </div>
                  <div className="mt-6">
                    <button onClick={() => set("consent", !form.consent)} className="flex items-start gap-3 text-left">
                       <div className={cn("mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition", form.consent ? "bg-slate-900 border-slate-900" : "bg-white border-slate-300")}>
                          {form.consent && <div className="text-white text-xs">✓</div>}
                       </div>
                       <div className="text-sm text-slate-900">I understand this is a visibility profile and not a housing application.</div>
                    </button>
                    {errors.consent ? <div className="mt-2 text-sm text-rose-600">{errors.consent}</div> : null}
                  </div>
                </div>
              </div>
            )}

            {screen === "identity" && (
              <div className="space-y-6">
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-slate-900">Identity</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Required</div>
                  </div>
                  <div className="mt-5 space-y-4">
                     <div>
                        <FieldLabel>First Name</FieldLabel>
                        <Input value={form.firstName} onChange={v => set("firstName", v)} error={errors.firstName} />
                     </div>
                     <div>
                        <FieldLabel>Last Initial</FieldLabel>
                        <Input value={form.lastInitial} onChange={v => set("lastInitial", v.slice(0,1))} error={errors.lastInitial} />
                     </div>
                  </div>
                  <ComplianceNote />
                </div>
              </div>
            )}

            {screen === "contact" && (
                <div className="space-y-6">
                    <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                        <div className="text-xl font-bold text-slate-900">Contact Info</div>
                        <div className="mt-5 space-y-4">
                            <div><FieldLabel>Email</FieldLabel><Input value={form.email} onChange={v => set("email", v)} error={errors.email} /></div>
                            <div><FieldLabel>Phone</FieldLabel><Input value={form.phone} onChange={v => set("phone", normalizePhone(v))} error={errors.phone} /></div>
                        </div>
                        <ComplianceNote />
                    </div>
                </div>
            )}

            {screen === "voucher" && (
                 <div className="space-y-6">
                    <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                        <div className="text-xl font-bold text-slate-900">Your Voucher</div>
                        <div className="mt-5 space-y-4">
                            <div>
                                <FieldLabel>Voucher Type</FieldLabel>
                                <Select value={form.voucherType} onChange={v => set("voucherType", v)} options={voucherOptions} labels={voucherLabels} error={errors.voucherType} />
                            </div>
                            <div>
                                <FieldLabel>Voucher Status</FieldLabel>
                                <Select value={form.voucherStatus} onChange={v => set("voucherStatus", v)} options={["Issued and ready for lease-up", "Issued, transferring", "Pending issuance"]} error={errors.voucherStatus} />
                            </div>
                            <div>
                                <FieldLabel>Monthly voucher amount</FieldLabel>
                                <Input value={form.monthlyVoucherAmount} onChange={v => set("monthlyVoucherAmount", v)} error={errors.monthlyVoucherAmount} />
                            </div>
                        </div>
                        <ComplianceNote />
                    </div>
                 </div>
            )}

            {screen === "household" && (
                <div className="space-y-6">
                    <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                        <div className="text-xl font-bold text-slate-900">Household</div>
                        <div className="mt-5 space-y-4">
                            <div>
                                <FieldLabel>Bedroom size needed</FieldLabel>
                                <Select value={form.bedroomSize} onChange={v => set("bedroomSize", v)} options={["0","1","2","3","4","5"]} labels={{"0":"SRO/Studio","1":"1 Bedroom","2":"2 Bedrooms","3":"3 Bedrooms","4":"4 Bedrooms","5":"5+ Bedrooms"}} error={errors.bedroomSize}/>
                            </div>
                            <div><FieldLabel>Number of people in household</FieldLabel><Input value={form.householdSize} onChange={v => set("householdSize", v)} error={errors.householdSize} /></div>
                            <div>
                                <FieldLabel>Why are you looking to move (select all that apply)</FieldLabel>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {moveReasons.map(r => (
                                        <button key={r.id} onClick={() => {
                                            const setHas = form.movingReasons.includes(r.id)
                                            set("movingReasons", setHas ? form.movingReasons.filter(x => x !== r.id) : [...form.movingReasons, r.id])
                                        }} className={cn("px-3 py-1 rounded-full text-sm border", form.movingReasons.includes(r.id) ? "bg-slate-900 text-white" : "bg-white")}>
                                            {r.title}
                                        </button>
                                    ))}
                                </div>
                            </div>
                             <div>
                                <FieldLabel>Tell us about yourself</FieldLabel>
                                <Input value={form.aboutYourself} onChange={v => set("aboutYourself", v)} />
                            </div>
                        </div>
                        <ComplianceNote />
                    </div>
                </div>
            )}
            
            {/* ... Other Steps (Timing, Location, Pets, Accommodation) similar structure ... */}
            
            {screen === "timing" && (
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                    <div className="text-xl font-bold text-slate-900">Timing</div>
                    <div className="mt-5 space-y-4">
                        <div>
                            <FieldLabel>Move-in window</FieldLabel>
                            <Select value={form.moveInWindow} onChange={v => set("moveInWindow", v)} options={["Immediately", "Within 30 days", "30–60 days", "Flexible"]} error={errors.moveInWindow}/>
                        </div>
                        <div>
                            <FieldLabel>Timing Flexibility</FieldLabel>
                            <Select 
                                value={form.timingFlex} 
                                onChange={v => set("timingFlex", v)} 
                                options={["Flexible start date", "Fixed move-in date", "Needs coordination assistance"]} 
                                placeholder="Select flexibility"
                            />
                        </div>
                    </div>
                    <ComplianceNote />
                </div>
            )}
            
            {screen === "location" && (
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                    <div className="text-xl font-bold text-slate-900">Location</div>
                    <div className="mt-5 space-y-4">
                        <div>
                            <FieldLabel>Boroughs</FieldLabel>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {boroughs.map(b => (
                                    <button 
                                        key={b.id} 
                                        onClick={() => {
                                            const has = form.boroughs.includes(b.id)
                                            set("boroughs", has ? form.boroughs.filter(x => x !== b.id) : [...form.boroughs, b.id])
                                        }}
                                        className={cn("px-3 py-1 rounded-full text-sm border transition", form.boroughs.includes(b.id) ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-300 hover:border-slate-400")}
                                    >
                                        {b.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                           <FieldLabel>NYC Zip Codes</FieldLabel>
                           <div className="flex gap-2 mt-1">
                                <div className="flex-1">
                                    <Input value={zipDraft} onChange={setZipDraft} placeholder="Zip Code" error={errors.zipDraft} />
                                </div>
                             <button onClick={addZip} className="px-4 rounded-xl bg-slate-900 text-white">Add</button>
                           </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {form.zipCodes.map(z => <Pill key={z} label={z} onClick={() => removeZip(z)} />)}
                        </div>
                        {errors.location && <div className="text-red-500 text-sm">{errors.location}</div>}
                    </div>
                    <ComplianceNote />
                </div>
            )}

            {screen === "pets" && (
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                   <div className="text-xl font-bold text-slate-900">Pets</div>
                   <div className="mt-5 space-y-4">
                       <div>
                           <FieldLabel>Do you have pets?</FieldLabel>
                           <Select value={form.hasPets} onChange={v => set("hasPets", v as any)} options={["No", "Yes"]} placeholder="Select" />
                       </div>
                       {form.hasPets === "Yes" && (
                           <>
                             <div>
                                 <FieldLabel>Is this a service animal?</FieldLabel>
                                 <Select value={form.isServiceAnimal} onChange={v => set("isServiceAnimal", v as any)} options={["No", "Yes"]} placeholder="Select" />
                             </div>
                             {form.isServiceAnimal === "Yes" && (
                                 <div>
                                     <FieldLabel>Do you have documentation?</FieldLabel>
                                     <Select value={form.hasServiceDocumentation} onChange={v => set("hasServiceDocumentation", v as any)} options={["No", "Yes"]} placeholder="Select" />
                                 </div>
                             )}
                             <div>
                                 <FieldLabel>Pet Description</FieldLabel>
                                 <Input value={form.petType} onChange={v => set("petType", v)} placeholder="Type/Breed/Weight" />
                             </div>
                           </>
                       )}
                   </div>
                   <ComplianceNote />
                </div>
            )}
            
            {screen === "accommodation" && (
                <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                   <div className="text-xl font-bold text-slate-900">Accommodation</div>
                   <div className="mt-5">
                       <FieldLabel>Do you or anyone in your household need wheelchair accessibility or other accommodations?</FieldLabel>
                       <Select value={form.accommodationNeeded} onChange={v => set("accommodationNeeded", v as any)} options={["No", "Yes"]} placeholder="Select" />
                   </div>
                   <ComplianceNote />
                </div>
            )}

            {screen === "agent" && (
               <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                   <div className="text-xl font-bold text-slate-900">Agent Support</div>
                   <div className="text-sm text-slate-600 mt-1">An agent can help guide you through the leasing process</div>
                   <div className="mt-5 space-y-4">
                       <label className="flex gap-3 p-4 border rounded-xl cursor-pointer">
                           <input type="radio" checked={form.agentAssignment === "Assigned automatically"} onChange={() => set("agentAssignment", "Assigned automatically")} />
                           <div>Assign me an agent when match occurs</div>
                       </label>
                       <label className="flex gap-3 p-4 border rounded-xl cursor-pointer">
                           <input type="radio" checked={form.agentAssignment !== "Assigned automatically"} onChange={() => { if(form.agentAssignment === "Assigned automatically") set("agentAssignment", "") }} />
                           <div>I already have an agent</div>
                       </label>
                       
                       {form.agentAssignment !== "Assigned automatically" && (
                           <div className="pl-6 border-l-2">
                               {!selectedAgent ? (
                                   <div className="flex gap-2">
                                       <div className="flex-1">
                                            <Input value={agentSearchQuery} onChange={setAgentSearchQuery} placeholder="Agent ID" />
                                       </div>
                                       <button onClick={handleAgentSearch} className="px-4 bg-slate-900 text-white rounded-xl min-w-[100px] flex justify-center items-center" disabled={isSearchingAgent}>
                                          {isSearchingAgent ? <Loader size="sm" className="text-white" /> : "Search"}
                                       </button>
                                   </div>
                               ) : (
                                   <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
                                       <div>
                                           <div className="font-bold">{selectedAgent.name}</div>
                                           <div className="text-xs">{selectedAgent.agent_id}</div>
                                       </div>
                                       <button onClick={() => { setSelectedAgent(null); set("agentAssignment", "") }}>✕</button>
                                   </div>
                               )}
                               {agentSearchError && <div className="text-red-500 text-sm mt-1">{agentSearchError}</div>}
                           </div>
                       )}
                       {errors.agentAssignment && <div className="text-red-500 text-sm">{errors.agentAssignment}</div>}
                   </div>
                   <ComplianceNote />
               </div>
            )}

            {screen === "visibility" && (
               <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                   <div className="text-xl font-bold text-slate-900">Control your visibility</div>
                   <div className="text-sm text-slate-600 mt-1 mb-5">You can turn your profile on or off at any time.</div>
                   <div className="mt-5">
                       <Toggle on={form.visibilityOn} setOn={v => set("visibilityOn", v)} label="Profile is visible to landlords and agents" description="When off, your profile is hidden from search results" />
                   </div>
               </div>
            )}

            {screen === "review" && (
               <div className="space-y-6">
                 <div className="rounded-[32px] border border-slate-300 bg-white p-6 shadow-sm">
                    <div className="text-xl font-bold text-slate-900">Review</div>
                    <div className="mt-5">
                        <TenantCard f={form} voucherTypes={voucherTypes} boroughs={boroughs} moveReasons={moveReasons} />
                    </div>
                    <Divider label="Certify" />
                    <div className="space-y-3">
                        <label className="flex gap-3"><input type="checkbox" checked={form.certifyAccuracy} onChange={e => set("certifyAccuracy", e.target.checked)}/> I certify information is accurate.</label>
                        <label className="flex gap-3"><input type="checkbox" checked={form.certifyNotApplication} onChange={e => set("certifyNotApplication", e.target.checked)}/> I understand this is not an application.</label>
                    </div>
                    {/* Errors */}
                    {(errors.certifyAccuracy || errors.certifyNotApplication) && <div className="text-red-500 text-sm">Please certify statements above.</div>}
                 </div>
               </div>
            )}

            {screen === "success" && (
                <div className="rounded-[32px] border border-slate-300 bg-white p-8 text-center">
                    <div className="text-2xl font-bold">🎉 Profile {hasProfile ? "Updated" : "Created"}!</div>
                    <div className="mt-4 flex gap-3 justify-center">
                        <button onClick={() => router.push("/dashboard")} className="px-6 py-3 bg-slate-900 text-white rounded-xl">Go to Dashboard</button>
                    </div>
                </div>
            )}

            {/* Navigation Buttons */}
            {screen !== "home" && screen !== "success" && (
              <div className="flex gap-3 mt-6">
                {stepIndex > 1 && (
                  <button onClick={back} className="flex-1 px-6 py-3 rounded-2xl border border-slate-300 hover:bg-slate-50">Back</button>
                )}

                <button onClick={next} className="flex-1 px-6 py-3 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 flex justify-center items-center" disabled={isSaving}>
                  {screen === "review" ? (isSaving ? <><Loader size="sm" className="text-white mr-2" /> Saving...</> : "Submit Profile") : "Continue"}
                </button>
              </div>
            )}
            
          </div>

          <div className="hidden lg:block lg:w-[380px] shrink-0">
            <div className="sticky top-6">
               <div className="text-xs font-semibold tracking-wider text-slate-500 mb-3 px-1">LIVE PREVIEW</div>
               <TenantCard f={form} onVisibilityToggle={v => set("visibilityOn", v)} voucherTypes={voucherTypes} boroughs={boroughs} moveReasons={moveReasons} />
            </div>
          </div>
        </div>
        
        <Modal 
            open={modalOpen} 
            title="Profile Hidden" 
            body="Your profile is currently hidden. Turn on visibility?" 
            primaryLabel="Turn On" 
            secondaryLabel="Keep Hidden" 
            onPrimary={() => { set("visibilityOn", true); setModalOpen(false); }} 
            onSecondary={() => setModalOpen(false)}
        />
        {toast && <Toast msg={toast} />}
      </div>
    </div>
  )
}
