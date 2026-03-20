import React, { ReactNode, createContext, useContext, useState } from 'react'

type AssistantPanelContextType = {
  /** Whether the assistant panel is currently open */
  isOpen: boolean
  /** Open the assistant panel */
  open: () => void
  /** Close the assistant panel */
  close: () => void
  /** Toggle the assistant panel open/closed */
  toggle: () => void
  /** Whether the AssistantPanelProvider is available (true when inside provider, false when outside) */
  isProviderAvailable: boolean
  /** Whether the assistant panel overlays the content instead of pushing it */
  overlay: boolean
  /** Whether the panel is expanded to max width */
  expanded: boolean
  /** Set the panel expanded state */
  setExpanded: (expanded: boolean) => void
}

const AssistantPanelContext = createContext<AssistantPanelContextType | undefined>(undefined)

/**
 * Hook to access assistant panel state and controls.
 *
 * Returns default no-op values when used outside AssistantPanelProvider
 * (for backwards compatibility when feature flag is disabled).
 *
 * Use `isProviderAvailable` to check if the provider is present and determine
 * whether to use the new assistant panel UI or fall back to legacy behavior.
 */
export const useAssistantPanel = () => {
  const context = useContext(AssistantPanelContext)

  // Return default no-op implementation when outside provider
  if (!context) {
    return {
      isOpen: false,
      open: () => {},
      close: () => {},
      toggle: () => {},
      isProviderAvailable: false,
      overlay: false,
      expanded: false,
      setExpanded: () => {},
    }
  }

  return context
}

export type AssistantPanelProviderProps = {
  children: ReactNode
  /** Whether the assistant panel overlays the content instead of pushing it */
  overlay?: boolean
}

export const AssistantPanelProvider = ({ children, overlay = false }: AssistantPanelProviderProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const open = () => setIsOpen(true)
  const close = () => setIsOpen(false)
  const toggle = () => setIsOpen(prev => !prev)

  const value: AssistantPanelContextType = {
    isOpen,
    open,
    close,
    toggle,
    isProviderAvailable: true,
    overlay,
    expanded,
    setExpanded,
  }

  return <AssistantPanelContext.Provider value={value}>{children}</AssistantPanelContext.Provider>
}
