"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
}

interface ConfirmContextValue {
  confirm: (title: string, message: string, options?: Partial<ConfirmOptions>) => Promise<boolean>
}

const ConfirmContext = createContext<ConfirmContextValue | undefined>(undefined)

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [dialogState, setDialogState] = useState<{
    open: boolean
    title: string
    message: string
    confirmLabel: string
    cancelLabel: string
    resolver?: (value: boolean) => void
  }>({
    open: false,
    title: "",
    message: "",
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
  })

  const confirm = useCallback((title: string, message: string, options?: Partial<ConfirmOptions>): Promise<boolean> => {
    return new Promise((resolve) => {
      setDialogState({
        open: true,
        title,
        message,
        confirmLabel: options?.confirmLabel || "Confirm",
        cancelLabel: options?.cancelLabel || "Cancel",
        resolver: resolve,
      })
    })
  }, [])

  const handleConfirm = useCallback(() => {
    dialogState.resolver?.(true)
    setDialogState((prev) => ({ ...prev, open: false }))
  }, [dialogState.resolver])

  const handleCancel = useCallback(() => {
    dialogState.resolver?.(false)
    setDialogState((prev) => ({ ...prev, open: false }))
  }, [dialogState.resolver])

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <ConfirmDialog
        open={dialogState.open}
        title={dialogState.title}
        message={dialogState.message}
        confirmLabel={dialogState.confirmLabel}
        cancelLabel={dialogState.cancelLabel}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useConfirm must be used within ConfirmDialogProvider")
  }
  return context
}
