import { substitute } from '@axon-enterprise/i18n'
/* eslint-enable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react'
import ReactDOM from 'react-dom'

import {
  AddIcon,
  AIEraIcon,
  BarChartIcon,
  CasesIcon,
  EvidenceIcon,
  FolderIcon,
  GpsFixedIcon,
  GroupIcon,
  HelpOutlineIcon,
  LogoAxonIcon,
  MailOutlineIcon,
  PersonIcon,
  PolicyIcon,
  SecurityIcon,
  SendForwardIcon,
  SettingsIcon,
  ShareIcon,
  ThemeIcon,
  ViewGridIcon,
} from '@axon-enterprise/icon'
import { AppProvider, Button } from '@axon-enterprise/spark'
import '@axon-enterprise/styles/dist/base.css' // eslint-disable-line import/no-unassigned-import

import { AssistantLayout } from '../src/components/AssistantLayout/AssistantLayout'
import { AssistantPanelProvider, useAssistantPanel } from '../src/components/AssistantPanel/AssistantPanelProvider'

import { MockAssistant } from './MockAssistant'
;

/* eslint-disable @typescript-eslint/no-explicit-any */
const win = window as any
win.__ = substitute(window as Record<string, unknown>).__SANDBOX_MOCK_COMPONENT__ = MockAssistant

interface NavItemProps {
  icon: React.ComponentType<{ size?: number; color?: string }>
  selected?: boolean
  onClick?: () => void
}

const NavItem = ({ icon: Icon, selected = false, onClick }: NavItemProps) => (
  <div
    role="button"
    tabIndex={0}
    onClick={onClick}
    onKeyDown={e => {
      if (e.key === 'Enter' || e.key === ' ') onClick?.()
    }}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 40,
      padding: '0 20px',
      position: 'relative',
      cursor: 'pointer',
    }}
  >
    {selected && (
      <div
        style={{
          position: 'absolute',
          inset: '0 -8px 0 0',
          backgroundColor: 'var(--yellow60, #fec62e)',
          borderRadius: '0 4px 4px 0',
          boxShadow: '0 7px 18px 0 rgba(0,0,0,0.1)',
        }}
      />
    )}
    <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={24} color={selected ? '#1a1a1a' : 'var(--cIconWeak)'} />
    </div>
  </div>
)

const RailNav = () => {
  const [activeIdx, setActiveIdx] = useState(0)

  const mainNavIcons = [
    EvidenceIcon,
    FolderIcon,
    ShareIcon,
    GroupIcon,
    BarChartIcon,
    ViewGridIcon,
    SendForwardIcon,
    GpsFixedIcon,
    SettingsIcon,
    PolicyIcon,
    CasesIcon,
  ]

  const bottomNavIcons = [HelpOutlineIcon, MailOutlineIcon, PersonIcon, SecurityIcon]

  return (
    <nav
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 64,
        height: '100%',
        backgroundColor: 'var(--cElevationRaisedDark, #1f1d23)',
        flexShrink: 0,
        borderRight: '1px solid var(--cStrokeWeakDark, rgba(255,255,255,0.15))',
        zIndex: 2,
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px 12px 36px',
        }}
      >
        <LogoAxonIcon size={42} />
      </div>

      {/* Main nav items */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          flex: 1,
          minHeight: 0,
        }}
      >
        {mainNavIcons.map((Icon, idx) => (
          <NavItem
            key={Icon.displayName ?? Icon.name}
            icon={Icon}
            selected={activeIdx === idx}
            onClick={() => setActiveIdx(idx)}
          />
        ))}
      </div>

      {/* Bottom nav items */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          padding: '12px 0',
        }}
      >
        {bottomNavIcons.map(Icon => (
          <NavItem key={Icon.displayName ?? Icon.name} icon={Icon} />
        ))}
        {/* Mode switch dots */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '0 20px',
            minHeight: 40,
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 8,
              backgroundColor: 'var(--yellow60, #fec62e)',
            }}
          />
          <div
            style={{
              width: 12,
              height: 6,
              borderRadius: 8,
              backgroundColor: 'var(--cIconDisabled)',
            }}
          />
        </div>
      </div>
    </nav>
  )
}

const UtilityHeader = () => {
  const { isOpen, toggle } = useAssistantPanel()

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64,
        paddingLeft: 'var(--spacerS, 8px)',
        paddingRight: 'var(--spacerM, 16px)',
        backgroundColor: 'var(--cElevationRaisedDark, #1f1d23)',
        borderBottom: '1px solid var(--cStrokeWeakDark, rgba(255,255,255,0.15))',
        boxShadow: '0 2px 4px 0 rgba(0,0,0,0.15)',
        flexShrink: 0,
        zIndex: 1,
      }}
    >
      {/* Left: product name */}
      <div style={{ paddingLeft: 'var(--spacerL, 24px)', paddingRight: 'var(--spacerXXL, 64px)' }}>
        <span
          style={{
            fontSize: 25,
            fontWeight: 500,
            lineHeight: '33px',
            letterSpacing: '-0.25px',
            color: 'var(--cTextHighContrast, var(--cTextStrong))',
          }}
        >
          {__('Evidence')}
        </span>
      </div>

      {/* Center: search area (empty) */}
      <div style={{ flex: 1, minWidth: 0 }} />

      {/* Right: action buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          paddingLeft: 'var(--spacerXXL, 64px)',
        }}
      >
        <Button
          icon={AddIcon}
          text={__('Import evidence')}
          variant={Button.variants.SecondaryNeutral}
          onClick={() => {}}
        />
        {/* Vertical divider */}
        <div
          style={{
            width: 0,
            height: 24,
            borderLeft: '1px solid var(--cStrokeWeak)',
          }}
        />
        <Button
          icon={AIEraIcon}
          text={__('Assistant')}
          variant={isOpen ? Button.variants.PrimaryKey : Button.variants.SecondaryNeutral}
          onClick={toggle}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            icon={ThemeIcon}
            variant={Button.variants.TertiaryNeutral}
            tooltip={{ text: __('Toggle theme'), placement: Button.tooltipPlacements.Bottom }}
            onClick={() => {}}
          />
        </div>
      </div>
    </header>
  )
}

const PageContent = () => (
  <div style={{ flex: 1, minHeight: 0, backgroundColor: 'var(--cElevationBaseDark, #141217)' }} />
)

const isDeepResearchView = new URLSearchParams(window.location.search).get('view') === 'deep-research'

const DeepResearchStandalone = () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { DeepResearchLanding } = require('../src/components/AssistantPanel/DeepResearchLanding')
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100%',
        backgroundColor: 'var(--cElevationBase, #141217)',
      }}
    >
      <DeepResearchLanding variant="overlay" onClose={() => window.close()} />
    </div>
  )
}

const App = () => (
  <AppProvider theme="dark" systemStyle="standard">
    {isDeepResearchView ? (
      <DeepResearchStandalone />
    ) : (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          width: '100%',
          backgroundColor: 'var(--cElevationBaseDark, #141217)',
        }}
      >
        {/* 3px gold brand bar */}
        <div
          style={{
            height: 3,
            backgroundColor: 'var(--yellow60, #fec62e)',
            flexShrink: 0,
            width: '100%',
          }}
        />

        {/* Main layout: rail nav + right panel */}
        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <AssistantPanelProvider>
            <RailNav />
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
              <UtilityHeader />
              <div style={{ flex: 1, minHeight: 0 }}>
                <AssistantLayout>
                  <PageContent />
                </AssistantLayout>
              </div>
            </div>
          </AssistantPanelProvider>
        </div>
      </div>
    )}
  </AppProvider>
)

ReactDOM.render(<App />, document.getElementById('root'))
