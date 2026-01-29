/**
 * UI component interfaces
 */

import type React from "react"

/**
 * Button component props
 */
export interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  className?: string
  icon?: React.ReactNode
}

/**
 * Card component props
 */
export interface CardProps {
  children: React.ReactNode
  title?: string
  description?: string
  className?: string
  onClick?: () => void
}

/**
 * Badge component props
 */
export interface BadgeProps {
  children: React.ReactNode
  variant?: "default" | "success" | "warning" | "error" | "info"
  size?: "sm" | "md" | "lg"
  className?: string
}

/**
 * Alert component props
 */
export interface AlertProps {
  children: React.ReactNode
  variant?: "default" | "success" | "warning" | "error" | "info"
  title?: string
  onClose?: () => void
  className?: string
}

/**
 * Toast component props
 */
export interface ToastProps {
  message: string
  type: "success" | "error" | "info"
  onClose: () => void
}

/**
 * Dropdown menu item
 */
export interface DropdownMenuItem {
  label: string
  icon?: React.ReactNode
  onClick: () => void
  variant?: "default" | "danger"
  disabled?: boolean
}

/**
 * Dropdown menu props
 */
export interface DropdownMenuProps {
  trigger: React.ReactNode
  items: DropdownMenuItem[]
  align?: "left" | "right"
  className?: string
}

/**
 * Sidebar navigation item
 */
export interface SidebarNavItem {
  id: string
  label: string
  icon: React.ReactNode
  href?: string
  onClick?: () => void
  badge?: string | number
  children?: SidebarNavItem[]
  isActive?: boolean
}

/**
 * Sidebar props
 */
export interface SidebarProps {
  items: SidebarNavItem[]
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  className?: string
}
