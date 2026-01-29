"use client"

import type React from "react"

import { forwardRef, useState } from "react"
import { Eye, EyeOff, CheckCircle, AlertCircle, X } from "lucide-react"

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  showPasswordToggle?: boolean
  icon?: React.ReactNode
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, error, className, showPasswordToggle, type, icon, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false)
    const isPasswordField = type === "password"
    const inputType = isPasswordField && showPasswordToggle ? (showPassword ? "text" : "password") : type

    return (
      <div className="space-y-1">
        {label && <label className="text-sm font-medium leading-none text-slate-700">{label}</label>}
        <div className="relative">
          {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">{icon}</div>}
          <input
            ref={ref}
            {...props}
            type={inputType}
            className={`w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F2537] focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500 ${icon ? "pl-9" : ""} ${showPasswordToggle && isPasswordField ? "pr-8" : ""} ${className || ""}`}
          />
          {showPasswordToggle && isPasswordField && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
      </div>
    )
  },
)
TextInput.displayName = "TextInput"

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(({ label, error, className, ...props }, ref) => {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm font-medium leading-none text-slate-700">{label}</label>}
      <textarea
        ref={ref}
        rows={3}
        {...props}
        className={`w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F2537] focus:border-transparent resize-none ${className || ""}`}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  )
})
TextArea.displayName = "TextArea"

interface SelectOption {
  value: string | number
  label: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: (string | SelectOption)[]
  includeEmpty?: boolean
  error?: string
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, includeEmpty, error, className, placeholder, ...props }, ref) => {
    const normalizedOptions: SelectOption[] = options.map((opt) =>
      typeof opt === "string" ? { value: opt, label: opt } : opt,
    )

    return (
      <div className="space-y-1">
        {label && <label className="text-sm font-medium leading-none text-slate-700">{label}</label>}
        <select
          ref={ref}
          {...props}
          className={`w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2537] focus:border-transparent ${error ? "border-red-500 bg-red-50" : ""} ${className || ""}`}
        >
          {(includeEmpty || placeholder) && <option value="">{placeholder || "Select..."}</option>}
          {normalizedOptions.map((opt) => (
            <option key={opt.value ?? opt.label} value={opt.value ?? opt.label}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
      </div>
    )
  },
)
Select.displayName = "Select"

interface ModalProps {
  title: string
  children: React.ReactNode
  onClose: () => void
  size?: "sm" | "md" | "lg"
}

export function Modal({ title, children, onClose, size = "md" }: ModalProps) {
  const sizeClass = size === "lg" ? "max-w-2xl" : size === "sm" ? "max-w-sm" : "max-w-md"
  
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`relative bg-white rounded-xl shadow-2xl w-full ${sizeClass} max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200`}>
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between rounded-t-xl z-10">
          <h2 className="text-base font-semibold text-[#0F2537]">{title}</h2>
          <button className="text-slate-400 hover:text-slate-600 transition-colors" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-4">
          {children}
        </div>
      </div>
    </div>
  )
}

interface ToastProps {
  message: string
  type?: "success" | "error" | "info"
  onClose?: () => void
}

export function Toast({ message, type = "success", onClose }: ToastProps) {
  
  const bgColor =
    type === "success"
      ? "bg-green-50 border-green-200"
      : type === "error"
        ? "bg-red-50 border-red-200"
        : "bg-blue-50 border-blue-200"
  
  const textColor = type === "success" ? "text-green-800" : type === "error" ? "text-red-800" : "text-blue-800"

  // Auto-close if onClose provided
  if (onClose) {
     setTimeout(onClose, 4000)
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg border shadow-lg ${bgColor} ${textColor} text-xs font-medium flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-300`}>
      {type === "success" && <CheckCircle className="w-4 h-4" />}
      {type === "error" && <AlertCircle className="w-4 h-4" />}
      {type === "info" && <AlertCircle className="w-4 h-4" />}
      {message}
      {onClose && (
        <button onClick={onClose} className="ml-2 hover:opacity-70">
            <X className="w-3 h-3" />
        </button>
      )}
    </div>
  )
}
