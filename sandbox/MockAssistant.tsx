import React, { useState } from 'react'

const UploadIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 16V6M12 6L8 10M12 6L16 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 17V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const SendIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 19V5M12 5L6 11M12 5L18 11"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

interface IconButtonProps {
  children: React.ReactNode
  disabled?: boolean
  onClick?: () => void
}

const IconButton = ({ children, disabled, onClick }: IconButtonProps) => {
  const [hovered, setHovered] = useState(false)
  const showHover = hovered && !disabled

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        appearance: 'none',
        border: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        borderRadius: '50%',
        backgroundColor: showHover ? 'var(--yellow60, #fec62e)' : 'transparent',
        // eslint-disable-next-line no-nested-ternary
        color: disabled ? 'var(--cTextDisabled)' : showHover ? '#1a1a1a' : 'var(--cIconWeak)',
        cursor: disabled ? 'default' : 'pointer',
        flexShrink: 0,
        padding: 0,
        transition: 'background-color 150ms, color 150ms',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  )
}

/**
 * Lightweight mock of the remote AxonAssistant component.
 * Replicates the DOM structure and styling the real remote renders so that
 * useInjectAddMenu can find the expected selectors.
 */
export const MockAssistant = () => {
  const [inputValue, setInputValue] = useState('')
  const hasText = inputValue.trim().length > 0

  return (
    <div
      className="axon-assistant-root"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: 'var(--cElevationBase)',
      }}
    >
      <div className="app-layout" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div className="app-panel" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <main
            className="app-main"
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              backgroundColor: 'var(--cElevationRaised)',
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
                padding: 16,
                color: 'var(--cTextDisabled)',
                fontSize: 16,
                overflow: 'auto',
              }}
            >
              {__('Type a message...')}
            </div>

            <div
              className="app-input-area"
              style={{
                flexShrink: 0,
                backgroundColor: 'var(--cElevationRaisedDark, #1f1d23)',
                borderTop: '1px solid var(--cStrokeWeakDark, rgba(255,255,255,0.15))',
                padding: '8px 12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    flex: 1,
                    border: '1px solid var(--cStrokeWeakDark, rgba(255,255,255,0.12))',
                    borderRadius: 8,
                    padding: '8px 12px',
                    backgroundColor: 'transparent',
                  }}
                >
                  <textarea
                    placeholder={__('Type a message...')}
                    rows={1}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    style={{
                      width: '100%',
                      resize: 'none',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontFamily: 'inherit',
                      fontSize: 16,
                      lineHeight: '22px',
                      color: 'var(--cTextStrong)',
                      padding: 0,
                      display: 'block',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <IconButton>
                  <UploadIcon size={24} />
                </IconButton>
                <IconButton disabled={!hasText}>
                  <SendIcon size={24} />
                </IconButton>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
