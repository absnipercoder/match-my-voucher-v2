import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface LoaderProps {
  className?: string
  size?: "sm" | "md" | "lg"
  variant?: "spinner" | "dots"
}

export function Loader({ className, size = "md" }: LoaderProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  }
  
  return (
    <Loader2 className={cn("animate-spin text-emerald-600", sizeClasses[size], className)} />
  )
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full">
       <Loader size="lg" />
    </div>
  )
}

export function OverlayLoader({ label }: { label?: string }) {
  return (
    <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-50 flex flex-col items-center justify-center rounded-3xl">
       <div className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center">
         <Loader size="md" />
         {label && <div className="mt-2 text-xs font-semibold text-slate-700">{label}</div>}
       </div>
    </div>
  )
}
