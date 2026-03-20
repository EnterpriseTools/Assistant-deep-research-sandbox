import React, { useCallback, useRef, useState } from 'react'

import { AddIcon, ArrowUpwardIcon, ChevronRightIcon, CloseIcon } from '@axon-enterprise/icon'
import { Button } from '@axon-enterprise/spark'

interface DeepResearchLandingProps {
  onClose: () => void
  /** 'panel' shows Assistant Chat button under title; 'overlay' shows close X on top right */
  variant?: 'panel' | 'overlay'
}

const SVG_SIZE = 80
const C = 'currentColor'
const DOT = 'var(--cFillStrong, rgba(255,255,255,0.12))'

const Timeline = () => (
  <svg width={SVG_SIZE} height={SVG_SIZE} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <line x1="4" y1="64" x2="76" y2="64" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
    <polyline
      points="16,43 24,43 24,23 32,23 32,35 48,35 48,23 56,23 56,35 64,15"
      stroke={DOT}
      strokeWidth="1.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="16" y1="64" x2="16" y2="48" stroke={C} strokeWidth="1.5" />
    <line x1="32" y1="64" x2="32" y2="28" stroke={C} strokeWidth="1.5" />
    <line x1="48" y1="64" x2="48" y2="28" stroke={C} strokeWidth="1.5" />
    <line x1="64" y1="64" x2="64" y2="20" stroke={C} strokeWidth="1.5" />
    <rect x="10" y="38" width="12" height="10" rx="2" fill={DOT} stroke={C} strokeWidth="1" />
    <line x1="12" y1="42" x2="20" y2="42" stroke={C} strokeWidth="1" />
    <line x1="12" y1="45" x2="18" y2="45" stroke={C} strokeWidth="1" />
    <rect x="26" y="18" width="12" height="10" rx="2" fill={DOT} stroke={C} strokeWidth="1" />
    <line x1="28" y1="22" x2="36" y2="22" stroke={C} strokeWidth="1" />
    <line x1="28" y1="25" x2="34" y2="25" stroke={C} strokeWidth="1" />
    <rect x="42" y="30" width="12" height="10" rx="2" fill={DOT} stroke={C} strokeWidth="1" />
    <line x1="44" y1="34" x2="52" y2="34" stroke={C} strokeWidth="1" />
    <line x1="44" y1="37" x2="50" y2="37" stroke={C} strokeWidth="1" />
    <rect x="58" y="10" width="12" height="10" rx="2" fill={DOT} stroke={C} strokeWidth="1" />
    <line x1="60" y1="14" x2="68" y2="14" stroke={C} strokeWidth="1" />
    <line x1="60" y1="17" x2="66" y2="17" stroke={C} strokeWidth="1" />
    <circle cx="16" cy="64" r="2.5" fill={DOT} />
    <circle cx="32" cy="64" r="2.5" fill={DOT} />
    <circle cx="48" cy="64" r="2.5" fill={DOT} />
    <circle cx="64" cy="64" r="2.5" fill={DOT} />
    <line x1="24" y1="62" x2="24" y2="66" stroke={C} strokeWidth="1" />
    <line x1="40" y1="62" x2="40" y2="66" stroke={C} strokeWidth="1" />
    <line x1="56" y1="62" x2="56" y2="66" stroke={C} strokeWidth="1" />
    <line x1="12" y1="70" x2="20" y2="70" stroke={C} strokeWidth="1" opacity="0.6" />
    <line x1="28" y1="70" x2="36" y2="70" stroke={C} strokeWidth="1" opacity="0.6" />
    <line x1="44" y1="70" x2="52" y2="70" stroke={C} strokeWidth="1" opacity="0.6" />
    <line x1="60" y1="70" x2="68" y2="70" stroke={C} strokeWidth="1" opacity="0.6" />
  </svg>
)

const EntityChart = () => (
  <svg width={SVG_SIZE} height={SVG_SIZE} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <line x1="40" y1="16" x2="16" y2="34" stroke={C} strokeWidth="1.5" />
    <line x1="40" y1="16" x2="64" y2="34" stroke={C} strokeWidth="1.5" />
    <line x1="40" y1="16" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="16" y1="34" x2="64" y2="34" stroke={C} strokeWidth="1.5" />
    <line x1="16" y1="34" x2="12" y2="62" stroke={C} strokeWidth="1.5" />
    <line x1="16" y1="34" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="64" y1="34" x2="68" y2="62" stroke={C} strokeWidth="1.5" />
    <line x1="64" y1="34" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="12" y1="62" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="68" y1="62" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="12" y1="62" x2="32" y2="68" stroke={C} strokeWidth="1.5" />
    <line x1="68" y1="62" x2="48" y2="68" stroke={C} strokeWidth="1.5" />
    <line x1="32" y1="68" x2="48" y2="68" stroke={C} strokeWidth="1.5" />
    <line x1="32" y1="68" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="48" y1="68" x2="40" y2="52" stroke={C} strokeWidth="1.5" />
    <circle cx="40" cy="16" r="7" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="16" cy="34" r="6" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="64" cy="34" r="6" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="40" cy="52" r="7" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="12" cy="62" r="5" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="68" cy="62" r="5" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="32" cy="68" r="4" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="48" cy="68" r="4" fill={DOT} stroke={C} strokeWidth="1" />
  </svg>
)

const InterviewAssist = () => (
  <svg width={SVG_SIZE} height={SVG_SIZE} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path d="M30 28 C34 34 42 32 48 36" stroke={C} strokeWidth="1.5" fill="none" strokeDasharray="4 3" />
    <polygon points="47,33 51,37 46,38" fill={DOT} />
    <rect x="4" y="6" width="36" height="22" rx="4" fill={DOT} stroke={C} strokeWidth="1.5" />
    <polygon points="12,28 17,36 22,28" fill={DOT} stroke={C} strokeWidth="1.5" strokeLinejoin="round" />
    <line x1="10" y1="13" x2="34" y2="13" stroke={C} strokeWidth="1.5" />
    <line x1="10" y1="18" x2="30" y2="18" stroke={C} strokeWidth="1" />
    <line x1="10" y1="22" x2="24" y2="22" stroke={C} strokeWidth="1" />
    <rect x="40" y="34" width="36" height="22" rx="4" fill={DOT} stroke={C} strokeWidth="1.5" />
    <polygon points="56,56 61,64 66,56" fill={DOT} stroke={C} strokeWidth="1.5" strokeLinejoin="round" />
    <line x1="46" y1="41" x2="70" y2="41" stroke={C} strokeWidth="1.5" />
    <line x1="46" y1="46" x2="66" y2="46" stroke={C} strokeWidth="1" />
    <line x1="46" y1="50" x2="58" y2="50" stroke={C} strokeWidth="1" />
    <circle cx="14" cy="68" r="8" fill={DOT} stroke={C} strokeWidth="1.5" />
    <path d="M10 66 Q10 60 14 58 Q18 60 18 66" stroke={C} strokeWidth="1.5" fill="none" />
    <line x1="11" y1="69" x2="17" y2="69" stroke={C} strokeWidth="1.5" />
    <line x1="11.5" y1="71" x2="16.5" y2="71" stroke={C} strokeWidth="1.5" />
    <line x1="12" y1="73" x2="16" y2="73" stroke={C} strokeWidth="1" />
    <line x1="14" y1="55" x2="14" y2="57" stroke={C} strokeWidth="1.5" />
    <line x1="7" y1="62" x2="9" y2="63" stroke={C} strokeWidth="1.5" />
    <line x1="21" y1="62" x2="19" y2="63" stroke={C} strokeWidth="1.5" />
    <line x1="26" y1="64" x2="42" y2="64" stroke={C} strokeWidth="1.5" />
    <line x1="26" y1="68" x2="38" y2="68" stroke={C} strokeWidth="1" />
    <line x1="26" y1="72" x2="34" y2="72" stroke={C} strokeWidth="1" />
  </svg>
)

const InterviewAnalysis = () => (
  <svg width={SVG_SIZE} height={SVG_SIZE} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <line x1="12" y1="8" x2="12" y2="58" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12" y1="58" x2="74" y2="58" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12" y1="18" x2="74" y2="18" stroke={C} strokeWidth="1" opacity="0.3" />
    <line x1="12" y1="30" x2="74" y2="30" stroke={C} strokeWidth="1" opacity="0.3" />
    <line x1="12" y1="42" x2="74" y2="42" stroke={C} strokeWidth="1" opacity="0.3" />
    <rect x="16" y="24" width="7" height="34" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" />
    <rect x="24" y="32" width="7" height="26" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" opacity="0.5" />
    <rect x="36" y="36" width="7" height="22" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" />
    <rect x="44" y="44" width="7" height="14" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" opacity="0.5" />
    <rect x="56" y="16" width="7" height="42" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" />
    <rect x="64" y="28" width="7" height="30" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" opacity="0.5" />
    <polyline
      points="19,22 39,34 59,14"
      stroke={C}
      strokeWidth="1.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="19" cy="22" r="3" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="39" cy="34" r="3" fill={DOT} stroke={C} strokeWidth="1" />
    <circle cx="59" cy="14" r="3" fill={DOT} stroke={C} strokeWidth="1" />
    <polyline
      points="27,30 47,42 67,26"
      stroke={C}
      strokeWidth="1.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="4 3"
      opacity="0.7"
    />
    <line x1="8" y1="18" x2="12" y2="18" stroke={C} strokeWidth="1.5" />
    <line x1="8" y1="30" x2="12" y2="30" stroke={C} strokeWidth="1.5" />
    <line x1="8" y1="42" x2="12" y2="42" stroke={C} strokeWidth="1.5" />
    <rect x="16" y="65" width="7" height="5" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" />
    <line x1="25" y1="67.5" x2="35" y2="67.5" stroke={C} strokeWidth="1" opacity="0.6" />
    <rect x="40" y="65" width="7" height="5" rx="1.5" fill={DOT} stroke={C} strokeWidth="1" opacity="0.5" />
    <line x1="49" y1="67.5" x2="59" y2="67.5" stroke={C} strokeWidth="1" opacity="0.6" />
  </svg>
)

const SceneDiagrams = () => (
  <svg width={SVG_SIZE} height={SVG_SIZE} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <rect x="6" y="6" width="68" height="68" rx="3" fill={DOT} stroke={C} strokeWidth="1.5" />
    <line x1="6" y1="36" x2="38" y2="36" stroke={C} strokeWidth="1.5" />
    <line x1="44" y1="6" x2="44" y2="30" stroke={C} strokeWidth="1.5" />
    <line x1="44" y1="52" x2="74" y2="52" stroke={C} strokeWidth="1.5" />
    <line x1="6" y1="56" x2="26" y2="56" stroke={C} strokeWidth="1.5" />
    <path d="M38 36 Q44 40 44 30" stroke={C} strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
    <path d="M26 56 Q32 52 26 46" stroke={C} strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
    <polyline
      points="24,22 38,26 58,28"
      stroke={C}
      strokeWidth="1.5"
      fill="none"
      strokeDasharray="5 3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="20,46 30,50 44,56 58,64"
      stroke={C}
      strokeWidth="1.5"
      fill="none"
      strokeDasharray="5 3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="24" cy="22" r="4" fill={DOT} />
    <circle cx="24" cy="22" r="6.5" fill="none" stroke={DOT} strokeWidth="1.5" opacity="0.5" />
    <circle cx="58" cy="28" r="4" fill={DOT} />
    <circle cx="58" cy="28" r="6.5" fill="none" stroke={DOT} strokeWidth="1.5" opacity="0.5" />
    <circle cx="20" cy="46" r="4" fill={DOT} />
    <circle cx="20" cy="46" r="6.5" fill="none" stroke={DOT} strokeWidth="1.5" opacity="0.5" />
    <circle cx="58" cy="64" r="4" fill={DOT} />
    <circle cx="58" cy="64" r="6.5" fill="none" stroke={DOT} strokeWidth="1.5" opacity="0.5" />
    <rect x="14" y="10" width="8" height="6" rx="1.5" fill={DOT} stroke={C} strokeWidth="1.5" />
    <rect x="52" y="12" width="10" height="8" rx="1.5" fill={DOT} stroke={C} strokeWidth="1.5" />
    <rect x="10" y="62" width="8" height="8" rx="1.5" fill={DOT} stroke={C} strokeWidth="1.5" />
    <line x1="8" y1="78" x2="42" y2="78" stroke={C} strokeWidth="1.5" />
    <line x1="8" y1="76" x2="8" y2="80" stroke={C} strokeWidth="1.5" />
    <line x1="42" y1="76" x2="42" y2="80" stroke={C} strokeWidth="1.5" />
  </svg>
)

const LINE_HEIGHT = 20
const MAX_ROWS = 4

const analysisCards = [
  { label: __('Timeline'), Illustration: Timeline },
  { label: __('Entity Chart'), Illustration: EntityChart },
  { label: __('Interview Assist'), Illustration: InterviewAssist },
  { label: __('Interview Report'), Illustration: InterviewAnalysis },
  { label: __('Scene Diagrams'), Illustration: SceneDiagrams },
]

export const DeepResearchLanding = ({ onClose, variant = 'panel' }: DeepResearchLandingProps) => {
  const [inputValue, setInputValue] = useState('')
  const [selectedEvidenceCount] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const canSend = inputValue.trim().length > 0

  const resetHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, LINE_HEIGHT * MAX_ROWS)}px`
  }, [])

  const handleSend = useCallback(() => {
    const trimmed = inputValue.trim()
    if (trimmed) {
      setInputValue('')
      requestAnimationFrame(() => {
        const el = textareaRef.current
        if (el) el.style.height = 'auto'
      })
    }
  }, [inputValue])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputValue(event.target.value)
      resetHeight()
    },
    [resetHeight]
  )

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: variant === 'overlay' ? 'var(--cElevationBase, #141217)' : 'var(--cElevationBase)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexDirection: variant === 'overlay' ? 'row' : 'column',
          alignItems: variant === 'overlay' ? 'center' : undefined,
          justifyContent: variant === 'overlay' ? 'space-between' : undefined,
          gap: variant === 'overlay' ? 0 : 12,
          padding: '12px 16px',
          flexShrink: 0,
          borderBottom: '1px solid var(--cStrokeWeak)',
        }}
      >
        <span
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: 'var(--cTextStrong)',
          }}
        >
          {__('Deep Research')}
        </span>
        {variant === 'overlay' ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={__('Close')}
            style={{
              appearance: 'none',
              border: 'none',
              background: 'transparent',
              color: 'var(--cTextWeak)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: '50%',
              padding: 0,
            }}
          >
            <CloseIcon size={20} />
          </button>
        ) : (
          <div>
            <Button
              icon={ChevronRightIcon}
              text={__('Assistant Chat')}
              variant={Button.variants.SecondaryNeutral}
              size="small"
              onClick={onClose}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          padding: '0 24px',
          minHeight: 0,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 820,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* Empty state: "What can I help with?" */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              paddingTop: 'var(--spacerXXL, 48px)',
              paddingBottom: 0,
            }}
          >
            <span
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: 'var(--cTextWeak)',
              }}
            >
              {__('What can I help with?')}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span
                style={{
                  fontSize: 16,
                  color: 'var(--cTextWeak)',
                }}
              >
                {__('Select a case to get started')}
              </span>
              <Button
                variant={Button.variants.PrimaryNeutral}
                size="small"
                text={__('Select a case')}
                onClick={() => {}}
              />
            </div>
          </div>

          {/* Chat input */}
          <div style={{ width: '100%', marginTop: 40 }}>
            <div
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 8,
                border: '1px solid var(--cStrokeWeak, rgba(255,255,255,0.15))',
                backgroundColor: 'var(--cElevationOverlay, #2a2730)',
                boxSizing: 'border-box',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <textarea
                  ref={textareaRef}
                  aria-label={__('Ask something')}
                  value={inputValue}
                  placeholder={__('Ask something...')}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  style={{
                    width: '100%',
                    resize: 'none',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    padding: '8px 0',
                    minHeight: 40,
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    color: 'var(--cTextStrong)',
                    lineHeight: `${LINE_HEIGHT}px`,
                    boxSizing: 'border-box',
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                      type="button"
                      style={{
                        all: 'unset',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        height: 26,
                        boxSizing: 'border-box',
                        borderRadius: 4,
                        backgroundColor: 'var(--cFillWeak, rgba(255,255,255,0.08))',
                        color: 'var(--cTextStrong, #fff)',
                        fontSize: 13,
                        lineHeight: '18px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <span>{__('Evidence')}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: 16,
                          height: 16,
                          padding: '0 4px',
                          borderRadius: 999,
                          backgroundColor: 'var(--cFillStrong, rgba(255,255,255,0.6))',
                          color: 'var(--cElevationOverlay, #141217)',
                          fontSize: 10,
                          fontWeight: 500,
                          lineHeight: 1,
                        }}
                      >
                        {selectedEvidenceCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      style={{
                        all: 'unset',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        height: 26,
                        boxSizing: 'border-box',
                        borderRadius: 4,
                        backgroundColor: 'var(--cFillWeak, rgba(255,255,255,0.08))',
                        color: 'var(--cTextStrong, #fff)',
                        fontSize: 13,
                        lineHeight: '18px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <AddIcon size={8} />
                      <span>{__('Add context')}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={!canSend}
                    onClick={handleSend}
                    aria-label={__('Send message')}
                    style={{
                      appearance: 'none',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      backgroundColor: canSend
                        ? 'var(--cFillStrong, rgba(255,255,255,0.6))'
                        : 'var(--cFillWeak, rgba(255,255,255,0.08))',
                      color: canSend
                        ? 'var(--cElevationOverlay, #141217)'
                        : 'var(--cTextDisabled, rgba(255,255,255,0.3))',
                      cursor: canSend ? 'pointer' : 'default',
                      flexShrink: 0,
                      padding: 0,
                      transition: 'background-color 150ms, color 150ms',
                    }}
                  >
                    <ArrowUpwardIcon size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis cards */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              width: '100%',
              paddingTop: 16,
            }}
          >
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--cTextStrong)',
              }}
            >
              {__('Start a new analysis')}
            </span>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {analysisCards.map(({ label, Illustration }) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    maxWidth: 160,
                  }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 128,
                      height: 104,
                      borderRadius: 8,
                      border: '1px solid var(--cStrokeWeak, rgba(255,255,255,0.15))',
                      backgroundColor: 'var(--cElevationRaised, #1f1d23)',
                      color: 'var(--cStrokeStrong, rgba(255,255,255,0.4))',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      transition: 'background-color 200ms',
                    }}
                  >
                    <Illustration />
                  </div>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: 'var(--cTextStrong)',
                    }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested prompt */}
          <div
            style={{
              fontSize: 14,
              color: 'var(--cTextWeak)',
              paddingTop: 12,
              paddingBottom: 24,
            }}
          >
            {__('I found a new interview in your case, ')}
            <span
              role="button"
              tabIndex={0}
              style={{
                textDecoration: 'underline',
                textUnderlineOffset: 3,
                cursor: 'pointer',
                color: 'var(--cTextStrong)',
              }}
            >
              {__('Interview_Officer_Martinez_03-15.mp4')}
            </span>
            {__(', would you like to create an ')}
            <span
              role="button"
              tabIndex={0}
              style={{
                textDecoration: 'underline',
                textUnderlineOffset: 3,
                cursor: 'pointer',
                color: 'var(--cTextStrong)',
              }}
            >
              {__('Interview Report')}
            </span>
            {'?'}
          </div>
        </div>
      </div>
    </div>
  )
}
