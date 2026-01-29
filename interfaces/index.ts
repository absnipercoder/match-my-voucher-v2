/**
 * Central export file for all interfaces
 * Import interfaces from this file for clean, organized imports
 * 
 * Example usage:
 * import { HousingProfile, AgentProfile, ToastMessage } from '@/interfaces'
 */

// Common interfaces
export type {
  Pet,
  CurrentUser,
  ToastMessage,
  ModalProps,
  BaseInputProps,
} from "./common"

// Page-specific interfaces
export type {
  HousingProfile,
  AgentProfile,
  Unit,
  DirectoryFilters,
  HomePageState,
  TenantDirectoryItem,
} from "./pages/home"

export type {
  DashboardTab,
  DashboardState,
  DashboardContentProps,
  DashboardNavItem,
} from "./pages/dashboard"

export type {
  SignInFormData,
  SignUpFormData,
  ForgotPasswordFormData,
  ResetPasswordFormData,
  ChangePasswordFormData,
  AuthError,
  AuthState,
  SignInModalProps,
} from "./pages/auth"

// Component interfaces
export type {
  HousingProfileFormProps,
  AgentProfileFormProps,
  PropertyFormProps,
  TextInputProps,
  SelectProps,
  TextAreaProps,
  CheckboxProps,
  MultiSelectProps,
} from "./components/forms"

export type {
  ButtonProps,
  CardProps,
  BadgeProps,
  AlertProps,
  ToastProps,
  DropdownMenuItem,
  DropdownMenuProps,
  SidebarNavItem,
  SidebarProps,
} from "./components/ui"

// Constants
export type {
  Borough,
  VoucherType,
  ReadinessOption,
  MoveReason,
  AgentSpecialization,
  Language,
  MatchStatus,
  NotificationType,
  MinimumLeaseTerm,
  ReadinessDB,
} from "./constants"
