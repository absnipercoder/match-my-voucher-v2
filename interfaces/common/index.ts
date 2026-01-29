/**
 * Common interfaces shared across multiple pages and components
 */

/**
 * Pet information structure
 */
export interface Pet {
  hasPets: string
  isServiceAnimal: string
  hasDocumentation: string
  description: string
}

/**
 * Current authenticated user data
 */
export interface CurrentUser {
  id: string
  name: string
  email: string
}

/**
 * Toast notification message structure
 */
export interface ToastMessage {
  message: string
  type: "success" | "error" | "info"
}

/**
 * Common modal component properties
 */
export interface ModalProps {
  onClose: () => void
  title: string
  children: React.ReactNode
  size?: "sm" | "md" | "lg"
}

/**
 * Base form input properties
 */
export interface BaseInputProps {
  label: string
  value: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
}
