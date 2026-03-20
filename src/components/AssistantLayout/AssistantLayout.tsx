import css from 'classnames'
import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { LanguageContext } from '@axon-enterprise/i18n-helpers'

import { AssistantPanel } from '../AssistantPanel/AssistantPanel'
import { useAssistantPanel } from '../AssistantPanel/AssistantPanelProvider'

import classes from './AssistantLayout.css'

interface AssistantLayoutProps {
  /** The main page content */
  children: React.ReactNode
}

const RESIZE_STEP = 2 // percentage points per Arrow key press
const RESIZE_MIN = 20
const RESIZE_MAX = 80

export const AssistantLayout = ({ children }: AssistantLayoutProps) => {
  const { isOpen: isAssistantOpen, overlay, isProviderAvailable, expanded } = useAssistantPanel()
  const { language: locale } = useContext(LanguageContext)

  // Push mode: contentWidth controls how much the content shrinks (default 75%)
  // Overlay mode: panelWidth is derived as 100 - contentWidth
  const [contentWidth, setContentWidth] = useState(75)
  const savedWidthRef = useRef(75)

  useEffect(() => {
    if (expanded) {
      savedWidthRef.current = contentWidth
      setContentWidth(RESIZE_MIN)
    } else if (savedWidthRef.current !== contentWidth) {
      setContentWidth(savedWidthRef.current)
    }
  }, [expanded]) // eslint-disable-line react-hooks/exhaustive-deps
  const [isResizing, setIsResizing] = useState(false)
  const [hasBeenOpened, setHasBeenOpened] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const containerRectRef = useRef({ left: 0, width: 0 })
  const panelContainerRef = useRef<HTMLDivElement>(null)
  const isRtlRef = useRef(false)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(([entry]) => {
      containerRectRef.current.width = entry.contentRect.width
    })

    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const isRtl = document.dir === 'rtl'

      let delta = 0

      switch (e.key) {
        case 'ArrowRight':
          delta = isRtl ? -RESIZE_STEP : RESIZE_STEP
          break
        case 'ArrowLeft':
          delta = isRtl ? RESIZE_STEP : -RESIZE_STEP
          break
        case 'Home':
          e.preventDefault()
          setContentWidth(RESIZE_MIN)
          return
        case 'End':
          e.preventDefault()
          setContentWidth(RESIZE_MAX)
          return
        default:
          return
      }

      e.preventDefault()
      setContentWidth(Math.min(Math.max(contentWidth + delta, RESIZE_MIN), RESIZE_MAX))
    },
    [contentWidth]
  )

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const container = containerRef.current
    if (container) {
      isRtlRef.current = document.dir === 'rtl'
      const rect = container.getBoundingClientRect()
      containerRectRef.current = { left: rect.left, width: rect.width }
    }
    setIsResizing(true)
    document.body.classList.add('assistant-resizing')
  }, [])

  // Document-level listeners are required for resize dragging because the mouse
  // can leave the resize handle (and even the component) during a drag. React
  // element-scoped handlers would stop firing once the pointer exits the element.
  // We only attach these listeners while actively resizing to minimise the scope.
  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      const { left, width } = containerRectRef.current
      if (width === 0) return

      const rawPercent = ((e.clientX - left) / width) * 100
      const newContentWidth = isRtlRef.current ? 100 - rawPercent : rawPercent
      const clampedWidth = Math.min(Math.max(newContentWidth, RESIZE_MIN), RESIZE_MAX)
      setContentWidth(clampedWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      document.body.classList.remove('assistant-resizing')
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  // Once mounted, the remote component stays in the DOM to avoid unmount-related state update
  // warnings from async operations inside the federated component.
  useEffect(() => {
    if (isAssistantOpen) {
      setHasBeenOpened(true)
    }
  }, [isAssistantOpen])

  const panelWidth = 100 - contentWidth

  if (!isProviderAvailable) {
    return <>{children}</>
  }

  return (
    <div className={classes.contentWrapper} ref={containerRef}>
      <div
        className={css(classes.contentContainer, {
          [classes.noTransition]: isResizing,
        })}
        style={!overlay && isAssistantOpen ? { width: `${contentWidth}%` } : undefined}
      >
        {children}
      </div>
      {!overlay && (
        <div
          className={css(classes.resizeHandle, { [classes.resizeHandleVisible]: isAssistantOpen })}
          onMouseDown={handleMouseDown}
          onKeyDown={handleKeyDown}
          role="slider"
          aria-label={__('Resize panel')}
          aria-valuemin={RESIZE_MIN}
          aria-valuemax={RESIZE_MAX}
          aria-valuenow={Math.round(contentWidth)}
          aria-orientation="horizontal"
          tabIndex={isAssistantOpen ? 0 : -1}
          aria-hidden={!isAssistantOpen}
        />
      )}
      <div
        ref={panelContainerRef}
        className={css(overlay ? classes.assistantContainerOverlay : classes.assistantContainerPush, {
          [classes.assistantOpen]: isAssistantOpen,
          [classes.noTransition]: isResizing,
        })}
        style={overlay && isAssistantOpen ? { width: `${panelWidth}%` } : undefined}
      >
        {overlay && (
          <div
            className={css(classes.resizeHandle, classes.resizeHandleOverlay, {
              [classes.resizeHandleVisible]: isAssistantOpen,
            })}
            onMouseDown={handleMouseDown}
            onKeyDown={handleKeyDown}
            role="slider"
            aria-label={__('Resize panel')}
            aria-valuemin={RESIZE_MIN}
            aria-valuemax={RESIZE_MAX}
            aria-valuenow={Math.round(panelWidth)}
            aria-orientation="horizontal"
            tabIndex={isAssistantOpen ? 0 : -1}
            aria-hidden={!isAssistantOpen}
          />
        )}
        {hasBeenOpened && <AssistantPanel locale={locale} />}
      </div>
    </div>
  )
}
