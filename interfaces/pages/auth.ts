/**
 * Authentication page interfaces
 */

/**
 * Sign in form data structure
 */
export interface SignInFormData {
  email: string
  password: string
  rememberMe?: boolean
}

/**
 * Sign up form data structure
 */
export interface SignUpFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  agreeToTerms: boolean
}

/**
 * Forgot password form data
 */
export interface ForgotPasswordFormData {
  email: string
}

/**
 * Reset password form data
 */
export interface ResetPasswordFormData {
  password: string
  confirmPassword: string
}

/**
 * Change password form data
 */
export interface ChangePasswordFormData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

/**
 * Authentication error structure
 */
export interface AuthError {
  message: string
  code?: string
  field?: string
}

/**
 * Authentication state
 */
export interface AuthState {
  isLoading: boolean
  error: AuthError | null
  success: string | null
}

/**
 * Sign in modal props
 */
export interface SignInModalProps {
  isOpen: boolean
  onClose: () => void
  defaultMode?: "signin" | "signup"
}
