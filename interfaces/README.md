# Interfaces Directory

This directory contains TypeScript interfaces organized by pages and components following industry best practices.

## Directory Structure

\`\`\`
interfaces/
├── index.ts                    # Central export file for all interfaces
├── common/
│   └── index.ts               # Shared interfaces (Pet, CurrentUser, ToastMessage, etc.)
├── pages/
│   ├── home.ts                # Home page interfaces (HousingProfile, AgentProfile, Unit, etc.)
│   ├── dashboard.ts           # Dashboard page interfaces
│   └── auth.ts                # Authentication page interfaces
├── components/
│   ├── forms.ts               # Form component interfaces
│   └── ui.ts                  # UI component interfaces
└── constants/
    └── index.ts               # Type definitions for constants
\`\`\`

## Usage

Import interfaces from the central index file for clean, organized imports:

\`\`\`typescript
// ✅ Recommended: Import from central index
import { HousingProfile, AgentProfile, ToastMessage } from '@/interfaces'

// ❌ Avoid: Direct imports from individual files
import { HousingProfile } from '@/interfaces/pages/home'
\`\`\`

## Interface Categories

### Common Interfaces (`common/index.ts`)
Shared interfaces used across multiple pages:
- `Pet` - Pet information structure
- `CurrentUser` - Authenticated user data
- `ToastMessage` - Toast notification structure
- `ModalProps` - Common modal properties
- `BaseInputProps` - Shared form input properties

### Page Interfaces

#### Home Page (`pages/home.ts`)
- `HousingProfile` - Housing profile data structure
- `AgentProfile` - Agent profile data structure
- `Unit` - Property unit information
- `DirectoryFilters` - Search and filter state
- `HomePageState` - Overall home page state management
- `TenantDirectoryItem` - Tenant directory item for display

#### Dashboard Page (`pages/dashboard.ts`)
- `DashboardTab` - Dashboard tab types
- `DashboardState` - Dashboard state management
- `DashboardContentProps` - Props for dashboard content component
- `DashboardNavItem` - Dashboard navigation item

#### Auth Pages (`pages/auth.ts`)
- `SignInFormData` - Sign in form structure
- `SignUpFormData` - Sign up form structure
- `ForgotPasswordFormData` - Password reset form
- `ResetPasswordFormData` - New password form
- `ChangePasswordFormData` - Change password form
- `AuthError` - Authentication error structure
- `AuthState` - Authentication state
- `SignInModalProps` - Sign in modal props

### Component Interfaces

#### Form Components (`components/forms.ts`)
- `HousingProfileFormProps` - Housing profile form properties
- `AgentProfileFormProps` - Agent profile form properties
- `PropertyFormProps` - Property form properties
- `TextInputProps` - Text input component props
- `SelectProps` - Select component props
- `TextAreaProps` - Textarea component props
- `CheckboxProps` - Checkbox component props
- `MultiSelectProps` - Multi-select component props

#### UI Components (`components/ui.ts`)
- `ButtonProps` - Button component properties
- `CardProps` - Card component properties
- `BadgeProps` - Badge component properties
- `AlertProps` - Alert component properties
- `ToastProps` - Toast component props
- `DropdownMenuItem` - Dropdown menu item
- `DropdownMenuProps` - Dropdown menu props
- `SidebarNavItem` - Sidebar navigation item
- `SidebarProps` - Sidebar props

### Constants (`constants/index.ts`)
Type definitions for application constants:
- `Borough` - Borough type union
- `VoucherType` - Voucher type union
- `ReadinessOption` - Readiness option union
- `MoveReason` - Move reason union
- `AgentSpecialization` - Agent specialization union
- `Language` - Language union
- `MatchStatus` - Match status union
- `NotificationType` - Notification type union
- `MinimumLeaseTerm` - Minimum lease term union
- `ReadinessDB` - Readiness database type union

## Relationship with `lib/types/database.ts`

The `lib/types/database.ts` file contains database-specific types that map directly to Supabase tables and views. The `interfaces/` folder contains UI and component-specific interfaces.

**When to use which:**
- Use `lib/types/database.ts` for database operations, API calls, and data fetching
- Use `interfaces/` for component props, page state, and UI-specific types

## Best Practices

1. **Always use the central index**: Import from `@/interfaces` instead of individual files
2. **Keep interfaces focused**: Each interface should represent a single, clear concept
3. **Use descriptive names**: Interface names should clearly indicate their purpose
4. **Document complex interfaces**: Add JSDoc comments for interfaces with non-obvious fields
5. **Avoid duplication**: If an interface is used in multiple places, put it in `common/`

## Examples

### Using form interfaces
\`\`\`typescript
import type { TextInputProps, SelectProps } from '@/interfaces'

function MyForm() {
  const inputProps: TextInputProps = {
    label: "Name",
    value: name,
    onChange: handleChange,
    required: true
  }
  
  return <TextInput {...inputProps} />
}
\`\`\`

### Using page state interfaces
\`\`\`typescript
import type { HomePageState } from '@/interfaces'

function HomePage() {
  const [state, setState] = useState<HomePageState>({
    activeTab: "home",
    dashboardTab: "housing",
    // ... other fields
  })
}
\`\`\`

### Using constant types
\`\`\`typescript
import type { Borough, VoucherType } from '@/interfaces'

function selectBorough(borough: Borough) {
  // TypeScript will ensure only valid borough values are passed
}
\`\`\`
