# Assistant Deep Research Sandbox

A lightweight prototyping sandbox for exploring different UX approaches to the **Deep Research** entry point in the Axon Assistant panel.

## Prototypes

| Option | Entry Point | Deep Research Behavior |
|--------|-------------|----------------------|
| **Opt 1** | Card button below input | Expands panel to full Deep Research landing page |
| **Opt 2** | Filter pill above input | Opens full-page dark overlay with close button |
| **Opt 3** | Plus menu with bordered container | Inline deep research mode within the input area |
| **Opt 4** | Card button at top of panel (yellow accent) | Expands panel to full Deep Research landing page |

## Getting Started

```bash
# Install dependencies (requires access to Axon's private npm registry)
npm install

# Start dev server
npm run dev
```

The sandbox will start at [http://localhost:4002](http://localhost:4002).

## Tech Stack

- **React 17** with TypeScript
- **Spark 2** (`@axon-enterprise/spark` v14) — Axon's design system
- **Rsbuild** — Fast Rust-based build tool
- **CSS Modules** with PostCSS

## Project Structure

```
├── sandbox/              # Dev server entry, mock components, build config
│   ├── index.tsx         # App shell with nav rail, utility header, layout
│   ├── MockAssistant.tsx # Lightweight mock of the remote AxonAssistant
│   ├── rsbuild.config.ts # Build configuration
│   └── stubs/            # Module stubs (telemetry, etc.)
├── src/
│   └── components/
│       ├── AssistantPanel/    # Core panel with prototype switcher
│       │   ├── AssistantPanel.tsx
│       │   ├── AssistantPanel.css
│       │   ├── AssistantPanelProvider.tsx
│       │   ├── DeepResearchLanding.tsx
│       │   └── loadRemoteComponent.ts
│       └── AssistantLayout/   # Resizable layout wrapper
│           ├── AssistantLayout.tsx
│           └── AssistantLayout.css
└── package.json
```
