"use client"

import { createContext, useContext } from "react"

interface AppContextType {
  isSignedIn: boolean
  setShowSignInModal: (show: boolean) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}

export const AppProvider = AppContext.Provider
