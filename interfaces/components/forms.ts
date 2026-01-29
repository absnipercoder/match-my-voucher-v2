/**
 * Form component interfaces
 */

import type React from "react"

/**
 * Housing profile form component props
 */
export interface HousingProfileFormProps {
  onSuccess?: () => void
  onShowToast?: (message: string) => void
}

/**
 * Agent profile form component props
 */
export interface AgentProfileFormProps {
  onSuccess?: () => void
  onShowToast?: (message: string) => void
}

/**
 * Property form component props
 */
export interface PropertyFormProps {
  onSuccess?: () => void
  onShowToast?: (message: string) => void
  propertyId?: string
}

/**
 * Text input component props
 */
export interface TextInputProps {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  required?: boolean
  disabled?: boolean
  icon?: React.ReactNode
  minLength?: number
}

/**
 * Select component props
 */
export interface SelectProps {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: string[]
  placeholder?: string
}

/**
 * Textarea component props
 */
export interface TextAreaProps {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
}

/**
 * Checkbox component props
 */
export interface CheckboxProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/**
 * Multi-select component props
 */
export interface MultiSelectProps {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  options: string[]
  placeholder?: string
}
