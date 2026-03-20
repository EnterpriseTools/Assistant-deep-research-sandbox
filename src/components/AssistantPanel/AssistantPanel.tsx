import React, { useCallback, useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom'

import { AddIcon, ArrowUpwardIcon, LightBulbIcon } from '@axon-enterprise/icon'
import { AppProvider, Body1, Body2, Button, Menu, Spinner, Stack, TextColor } from '@axon-enterprise/spark'
import { logger } from '@axon-enterprise/telemetry'

import { useAssistantPanel } from './AssistantPanelProvider'
import { DeepResearchLanding } from './DeepResearchLanding'
import { loadRemoteComponent } from './loadRemoteComponent'

import classes from './AssistantPanel.css'

type AssistantProps = {
  apiBase?: string
  locale?: string
}

type PanelState =
  | { status: 'loading' }
  | { status: 'ready'; Component: React.ComponentType<AssistantProps> }
  | { status: 'error'; error: Error }

type PrototypeId = 1 | 2 | 3 | 4

declare const ASSISTANT_API_BASE: string

type ErrorBoundaryState = { hasError: boolean; error: Error | null }

class AssistantErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  // eslint-disable-next-line class-methods-use-this
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.errorThrowable('[assistant] Component render error', error, {
      componentStack: info.componentStack,
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={classes.centered}>
          <p>{__('Failed to load assistant. Please try again later.')}</p>
          <pre className={classes.errorDetail}>{this.state.error?.message}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

const PROTOTYPES: PrototypeId[] = [1, 2, 3, 4]

const PrototypeSwitcher = ({ active, onChange }: { active: PrototypeId; onChange: (id: PrototypeId) => void }) => (
  <div className={classes.prototypeSwitcher}>
    <Stack direction="row" space="xs" alignItems="center">
      {PROTOTYPES.map(id => (
        <Button
          key={id}
          text={String(id)}
          variant={id === active ? Button.variants.PrimaryKey : Button.variants.SecondaryNeutral}
          onClick={() => onChange(id)}
          size="small"
        />
      ))}
    </Stack>
  </div>
)

const AddMenuButton = ({ onDeepResearch }: { onDeepResearch: () => void }) => {
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const menuId = 'deep-research-menu'

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={classes.drAddButton}
        aria-label={__('More options')}
        aria-haspopup="true"
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        onClick={() => setOpen(prev => !prev)}
      >
        <AddIcon size={16} />
      </button>
      <Menu
        id={menuId}
        anchorEl={btnRef.current}
        open={open}
        onClose={() => setOpen(false)}
        placement={Menu.placements.bottomStart}
      >
        <button
          type="button"
          className={classes.drMenuItem}
          onClick={() => {
            setOpen(false)
            onDeepResearch()
          }}
        >
          <span style={{ color: '#fec62e', display: 'inline-flex', flexShrink: 0 }}>
            <LightBulbIcon size={20} />
          </span>
          <div>
            <Body1>{__('Deep Research')}</Body1>
            <Body2 textColor={TextColor.Weak}>{__('Your case intelligence partner')}</Body2>
          </div>
        </button>
      </Menu>
    </>
  )
}

const DeepResearchInput = ({ onSend, onBack }: { onSend: (text: string) => void; onBack: () => void }) => {
  const [value, setValue] = useState('')
  const canSend = value.trim().length > 0
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const menuId = 'deep-research-back-menu'

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (trimmed) {
      onSend(trimmed)
      setValue('')
    }
  }, [value, onSend])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  return (
    <div className={classes.drContainer}>
      <div className={classes.drInputRow}>
        <button
          ref={btnRef}
          type="button"
          className={classes.drAddButton}
          aria-haspopup="true"
          aria-controls={menuOpen ? menuId : undefined}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(prev => !prev)}
        >
          <AddIcon size={16} />
        </button>
        <Menu
          id={menuId}
          anchorEl={btnRef.current}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          placement={Menu.placements.bottomStart}
        >
          <Menu.Item
            text={__('Assistant Chat')}
            onClick={() => {
              setMenuOpen(false)
              onBack()
            }}
          />
        </Menu>
        <textarea
          name="deep-research-input"
          aria-label={__('Deep research input')}
          value={value}
          placeholder={__('Select a case and a set of evidence to get started...')}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          className={classes.drTextarea}
        />
      </div>
      <Stack direction="row" space="s" allowItemShrink={false} justifyContent="space-between" alignItems="flex-end">
        <Stack direction="row" space="s" alignItems="center">
          <button type="button" className={classes.drPillButton} onClick={() => {}}>
            <span>{__('Select case')}</span>
          </button>
          <button type="button" className={classes.drPillButton} onClick={() => {}}>
            <AddIcon size={10} />
            <span>{__('Add context')}</span>
          </button>
        </Stack>
        <div className={classes.drSendWrap}>
          <Button
            variant={Button.variants.PrimaryNeutral}
            size="small"
            icon={ArrowUpwardIcon}
            tooltip={{ text: __('Send message'), placement: Button.tooltipPlacements.Top }}
            onClick={handleSend}
            disabled={!canSend}
          />
        </div>
      </Stack>
    </div>
  )
}

/**
 * Injects the "+" menu button into the remote component's input bar and
 * optionally hides that bar when deep research mode is active.
 * Also captures the `app-input-area` element for portaling the deep research input.
 */
function useInjectAddMenu(
  containerRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
  hideInputBar: boolean,
  styleInputBar = true,
  onInjected?: () => void
) {
  const portalRef = useRef<HTMLDivElement | null>(null)
  const inputBarRef = useRef<HTMLElement | null>(null)
  const inputAreaRef = useRef<HTMLElement | null>(null)
  const drPortalRef = useRef<HTMLDivElement | null>(null)
  const drPortalAfterRef = useRef<HTMLDivElement | null>(null)
  const drPortalMainTopRef = useRef<HTMLDivElement | null>(null)
  const appMainRef = useRef<HTMLElement | null>(null)
  const drOverlayRef = useRef<HTMLDivElement | null>(null)
  const injectedRef = useRef(false)

  const inject = useCallback(() => {
    const container = containerRef.current
    if (!container || injectedRef.current) return

    const input = container.querySelector<HTMLElement>('textarea, input[type="text"]')
    if (!input) return

    const inputArea = container.querySelector<HTMLElement>('.app-input-area')
    if (inputArea) {
      inputAreaRef.current = inputArea
      if (!drPortalRef.current) {
        const drPortal = document.createElement('div')
        inputArea.insertBefore(drPortal, inputArea.firstChild)
        drPortalRef.current = drPortal
      }
      if (!drPortalAfterRef.current) {
        const drPortalAfter = document.createElement('div')
        inputArea.appendChild(drPortalAfter)
        drPortalAfterRef.current = drPortalAfter
      }
    }

    const appMain = container.querySelector<HTMLElement>('.app-main')
    if (appMain) {
      appMainRef.current = appMain
      if (!drPortalMainTopRef.current) {
        const mainTopPortal = document.createElement('div')
        appMain.insertBefore(mainTopPortal, appMain.firstChild)
        drPortalMainTopRef.current = mainTopPortal
      }
    }

    let inputBar: HTMLElement | null = null
    let candidate: HTMLElement | null = input.parentElement
    while (candidate && candidate !== container) {
      if (candidate.querySelectorAll('button').length > 0 && candidate.contains(input)) {
        inputBar = candidate
        break
      }
      candidate = candidate.parentElement
    }
    if (!inputBar) return

    const containerRect = container.getBoundingClientRect()
    const barRect = inputBar.getBoundingClientRect()
    if (barRect.height > containerRect.height * 0.5) {
      for (const child of Array.from(inputBar.children) as HTMLElement[]) {
        if (child.contains(input) && child.querySelectorAll('button').length > 0) {
          inputBar = child
          break
        }
      }
    }

    inputBarRef.current = inputBar

    if (styleInputBar) {
      inputBar.classList.add('inputBarOverride')

      const portal = document.createElement('div')
      portal.className = classes.addMenuPortal
      inputBar.insertBefore(portal, inputBar.firstChild)
      portalRef.current = portal
    }
    injectedRef.current = true
    onInjected?.()
  }, [containerRef, styleInputBar, onInjected])

  useEffect(() => {
    if (inputBarRef.current) {
      if (hideInputBar) {
        inputBarRef.current.classList.add('inputBarHidden')
      } else {
        inputBarRef.current.classList.remove('inputBarHidden')
      }
    }

    if (appMainRef.current) {
      if (hideInputBar) {
        appMainRef.current.classList.add('drMainOverlay')
        if (!drOverlayRef.current) {
          const overlay = document.createElement('div')
          overlay.className = classes.drEmptyState
          overlay.textContent = __('Select a case and a set of evidence to get started...')
          appMainRef.current.appendChild(overlay)
          drOverlayRef.current = overlay
        }
      } else {
        appMainRef.current.classList.remove('drMainOverlay')
        if (drOverlayRef.current) {
          drOverlayRef.current.remove()
          drOverlayRef.current = null
        }
      }
    }
  }, [hideInputBar])

  useEffect(() => {
    if (!enabled) return
    const container = containerRef.current
    if (!container) return

    const observer = new MutationObserver(inject)
    observer.observe(container, { childList: true, subtree: true })
    inject()

    return () => {
      observer.disconnect()
      injectedRef.current = false
      if (inputBarRef.current) {
        inputBarRef.current.classList.remove('inputBarOverride')
        inputBarRef.current.classList.remove('inputBarHidden')
        inputBarRef.current = null
      }
      if (portalRef.current) {
        portalRef.current.remove()
        portalRef.current = null
      }
      if (drPortalRef.current) {
        drPortalRef.current.remove()
        drPortalRef.current = null
      }
      if (drPortalAfterRef.current) {
        drPortalAfterRef.current.remove()
        drPortalAfterRef.current = null
      }
      if (drPortalMainTopRef.current) {
        drPortalMainTopRef.current.remove()
        drPortalMainTopRef.current = null
      }
      if (drOverlayRef.current) {
        drOverlayRef.current.remove()
        drOverlayRef.current = null
      }
      if (appMainRef.current) {
        appMainRef.current.classList.remove('drMainOverlay')
        appMainRef.current = null
      }
      inputAreaRef.current = null
    }
  }, [enabled, containerRef, inject])

  return { portalRef, drPortalRef, drPortalAfterRef, drPortalMainTopRef }
}

export const AssistantPanel = ({ locale }: { locale?: string }) => {
  const [state, setState] = useState<PanelState>({ status: 'loading' })
  const [activePrototype, setActivePrototype] = useState<PrototypeId>(1)
  const [deepResearchMode, setDeepResearchMode] = useState(false)
  const { setExpanded } = useAssistantPanel()
  const containerRef = useRef<HTMLDivElement>(null)
  const isReady = state.status === 'ready'
  const hasAddMenu = activePrototype === 3
  const needsInjection = true
  const [, forceRender] = useState(0)
  const triggerRender = useCallback(() => forceRender(n => n + 1), [])
  const { portalRef, drPortalRef, drPortalAfterRef, drPortalMainTopRef } = useInjectAddMenu(
    containerRef,
    isReady && needsInjection,
    deepResearchMode,
    hasAddMenu,
    triggerRender
  )

  useEffect(() => {
    if (isReady) {
      const timer = setTimeout(triggerRender, 300)
      return () => clearTimeout(timer)
    }
  }, [isReady, triggerRender])

  useEffect(() => {
    if (deepResearchMode) {
      const timer = setTimeout(triggerRender, 50)
      return () => clearTimeout(timer)
    }
  }, [deepResearchMode, triggerRender])

  useEffect(() => {
    const timer = setTimeout(triggerRender, 100)
    return () => clearTimeout(timer)
  }, [activePrototype, triggerRender])

  const enterDeepResearch = useCallback(() => {
    setDeepResearchMode(true)
    if (activePrototype === 1 || activePrototype === 4) setExpanded(true)
  }, [activePrototype, setExpanded])

  const exitDeepResearch = useCallback(() => {
    setDeepResearchMode(false)
    setExpanded(false)
  }, [setExpanded])

  useEffect(() => {
    let cancelled = false

    loadRemoteComponent()
      .then(Component => {
        if (!cancelled) setState({ status: 'ready', Component })
      })
      .catch(error => {
        logger.error('[assistant] Failed to load remote component', error)
        if (!cancelled) setState({ status: 'error', error })
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') {
    return (
      <div className={classes.container}>
        <div className={classes.centered}>
          <Spinner aria-label={__('Loading assistant...')} />
        </div>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className={classes.container}>
        <div className={classes.centered}>
          <p>{__('Failed to load assistant. Please try again later.')}</p>
        </div>
      </div>
    )
  }

  const { Component } = state

  const showLandingPage = (activePrototype === 1 || activePrototype === 4) && deepResearchMode
  const showOverlay = activePrototype === 2 && deepResearchMode

  return (
    <div className={classes.container}>
      <PrototypeSwitcher
        active={activePrototype}
        onChange={id => {
          setActivePrototype(id)
          if (deepResearchMode) {
            setDeepResearchMode(false)
            setExpanded(false)
          }
        }}
      />
      {showLandingPage && <DeepResearchLanding onClose={exitDeepResearch} />}
      {showOverlay &&
        ReactDOM.createPortal(
          <AppProvider theme="dark" systemStyle="standard">
            <div className={`${classes.drFullOverlay} dark`}>
              <DeepResearchLanding variant="overlay" onClose={exitDeepResearch} />
            </div>
          </AppProvider>,
          document.body
        )}
      <div
        className={classes.remoteWrapper}
        ref={containerRef}
        style={showLandingPage ? { display: 'none' } : undefined}
      >
        <AssistantErrorBoundary>
          <Component apiBase={ASSISTANT_API_BASE} locale={locale} />
        </AssistantErrorBoundary>
        {hasAddMenu &&
          portalRef.current &&
          ReactDOM.createPortal(<AddMenuButton onDeepResearch={() => setDeepResearchMode(true)} />, portalRef.current)}
        {activePrototype === 2 &&
          !deepResearchMode &&
          drPortalRef.current &&
          ReactDOM.createPortal(
            <div className={classes.filterPillBar}>
              <button type="button" className={classes.filterPill} onClick={enterDeepResearch}>
                <span style={{ color: '#fec62e', display: 'inline-flex' }}>
                  <LightBulbIcon size={14} />
                </span>
                <span>{__('Deep Research')}</span>
              </button>
            </div>,
            drPortalRef.current
          )}
        {activePrototype === 1 &&
          !deepResearchMode &&
          drPortalAfterRef.current &&
          ReactDOM.createPortal(
            <div className={classes.drCardBar}>
              <button type="button" className={`${classes.drCard} ${classes.drCardWeak}`} onClick={enterDeepResearch}>
                <span style={{ color: '#fec62e', display: 'inline-flex', flexShrink: 0 }}>
                  <LightBulbIcon size={20} />
                </span>
                <div>
                  <Body1>{__('Switch to Deep Research')}</Body1>
                  <Body2 textColor={TextColor.Weak}>{__('Your case intelligence partner')}</Body2>
                </div>
              </button>
            </div>,
            drPortalAfterRef.current
          )}
        {activePrototype === 4 &&
          !deepResearchMode &&
          drPortalMainTopRef.current &&
          ReactDOM.createPortal(
            <div className={classes.drCardBarTop}>
              <button type="button" className={`${classes.drCard} ${classes.drCardWeak}`} onClick={enterDeepResearch}>
                <span style={{ color: '#fec62e', display: 'inline-flex', flexShrink: 0 }}>
                  <LightBulbIcon size={20} />
                </span>
                <div>
                  <Body1>{__('Switch to Deep Research')}</Body1>
                  <Body2 textColor={TextColor.Weak}>{__('Your case intelligence partner')}</Body2>
                </div>
              </button>
            </div>,
            drPortalMainTopRef.current
          )}
        {hasAddMenu &&
          deepResearchMode &&
          drPortalRef.current &&
          ReactDOM.createPortal(
            <DeepResearchInput
              onSend={text => {
                // eslint-disable-next-line no-console
                console.log('[deep-research] send:', text)
              }}
              onBack={() => setDeepResearchMode(false)}
            />,
            drPortalRef.current
          )}
      </div>
    </div>
  )
}
