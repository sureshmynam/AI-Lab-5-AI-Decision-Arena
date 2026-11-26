---
name: Syntactic Intelligence
colors:
  surface: '#0d1322'
  surface-dim: '#0d1322'
  surface-bright: '#33394a'
  surface-container-lowest: '#080e1d'
  surface-container-low: '#151b2b'
  surface-container: '#191f2f'
  surface-container-high: '#242a3a'
  surface-container-highest: '#2f3445'
  on-surface: '#dde2f8'
  on-surface-variant: '#c3c6d7'
  inverse-surface: '#dde2f8'
  inverse-on-surface: '#2a3040'
  outline: '#8d90a0'
  outline-variant: '#434655'
  surface-tint: '#b4c5ff'
  primary: '#b4c5ff'
  on-primary: '#002a78'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#0053db'
  secondary: '#4cd7f6'
  on-secondary: '#003640'
  secondary-container: '#03b5d3'
  on-secondary-container: '#00424e'
  tertiary: '#d0bcff'
  on-tertiary: '#3c0091'
  tertiary-container: '#7d4ce7'
  on-tertiary-container: '#f6edff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#e9ddff'
  tertiary-fixed-dim: '#d0bcff'
  on-tertiary-fixed: '#23005c'
  on-tertiary-fixed-variant: '#5516be'
  background: '#0d1322'
  on-background: '#dde2f8'
  surface-variant: '#2f3445'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 3rem
    fontWeight: '700'
    lineHeight: 3.5rem
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 2rem
    fontWeight: '600'
    lineHeight: 2.5rem
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: '600'
    lineHeight: 1.5rem
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: '400'
    lineHeight: 1.5rem
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: 1.375rem
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '400'
    lineHeight: 1.125rem
    letterSpacing: 0.01em
  label-code:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: '500'
    lineHeight: 1.125rem
    letterSpacing: -0.01em
  label-cf:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: '700'
    lineHeight: 1rem
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system delivers an authoritative, high-clarity environment engineered specifically for expert rule modeling, deterministic logic validation, and AI decision auditing. Stripping away the chaotic and unpredictable visual tropes of generative AI, the aesthetic prioritizes precision, mathematical determinism, and institutional confidence. 

The visual direction merges **Modern Enterprise SaaS** with **Cybernetic Precision**:
- **Controlled Luminescence:** Restrained, precise neon and electric accents (electric blue, cyan, cyber purple) emerge against deep, ink-tinted navy structures to signal state transitions, confidence scores, and rule activations.
- **Architectural Clarity:** Layouts rely on strict dimensional hierarchy, modular panels, and explicit status surfaces that emulate mission-critical diagnostic consoles.
- **Analytical Atmosphere:** Clean lines, deliberate padding, and micro-border illuminations inspire total confidence in mission-critical decision workflows.

## Colors

The palette is engineered for prolonged operational focus, high data density, and immediate cognitive parsing in complex rule execution engines:

- **Canvas & Surface (Neutral Palette):** Grounded in deep celestial navy (`#0B1120` canvas base) stepped upward through `#0F172A` (card background) and `#1E293B` (elevated panels/containers), preventing ocular fatigue while maintaining crisp separation from pure deep blacks.
- **Electric Blue (`#2563EB` / `#3B82F6`):** The primary engine color, representing logic anchors, active execution trees, primary CTAs, and active rule paths.
- **Vibrant Cyan (`#06B6D4`):** Secondary accent representing live inference matches, verified condition nodes, high Certainty Factors (CF ≥ 0.8), and active data streams.
- **Cyber Purple (`#8B5CF6`):** Tertiary token used for meta-heuristic configurations, conflict resolution modules, override states, and system-level hypothesis nodes.
- **High-Readability Text Matrix:** Pure stark white (`#FFFFFF`) for operational headers and primary metrics; cool slate (`#94A3B8`) for structural labels and parameters; muted blue-gray (`#64748B`) for disabled conditions and audit timestamps.

## Typography

The typography couples geometric structure with razor-sharp code clarity:

- **Headlines (Plus Jakarta Sans):** Provides an assertive, contemporary enterprise identity. Its geometric stance anchors dashboards, arena headers, and execution stages without feeling casual.
- **Interface & Narrative (Inter):** Leveraged across all body content, data tables, parameter inputs, and condition descriptions for industry-standard legibility and neutral rendering at scale.
- **Rule Identifiers & Certainty Metrics (JetBrains Mono):** Monospaced typography is strictly reserved for deterministic data: Rule IDs (e.g., `RULE_#4098`), Certainty Factors (`CF: 0.94`), logical operators (`AND`, `THEN`, `ELSE`), and execution latency timers.

## Layout & Spacing

The layout operates on a flexible 12-column responsive grid framed around modular analytical workspaces:

- **Canvas Density & Alignment:** Standard component margins follow an 8pt architectural rhythm, utilizing `space-xs` (4px) and `space-sm` (8px) for internal pill padding and tag margins, transitioning to `space-md` (16px) for module interiors and `space-lg` (24px) to separate logical arenas.
- **Responsive Modular Panels:** 
  - **Desktop (1280px+):** Tri-panel architecture with a persistent structural rule explorer (left), interactive decision canvas & execution arena (center, spanning 6-8 columns), and diagnostic trace/certainty inspector (right).
  - **Tablet (768px - 1279px):** Split layout with collapsable drawer navigation; execution trees fold to stacked vertical flow diagrams.
  - **Mobile (<768px):** Single-column stacked stream prioritizing final inference, outcome confidence factors, and tap-to-expand rule breakdown cards.

## Elevation & Depth

Visual hierarchy rejects muddy drop shadows in favor of volumetric dark layers accentuated by crisp border glows and low-opacity chromatic fields:

- **Surface Layering:**
  - Base: Deep navy foundation (`#0B1120`).
  - Level 1 (Card & Module Shells): `#0F172A` with a 1px solid stroke of `#1E293B`.
  - Level 2 (Selected/Active Rule Cards): `#1E293B` elevated with subtle inner tinting and vibrant 1px micro-borders (`#2563EB`/`#06B6D4` at 40% alpha).
  - Level 3 (Flyouts & Popovers): `#1E293B` backed by a heavy backdrop blur (`backdrop-blur-md`) and an ambient, low-spread luminescent shadow (`0 8px 32px -4px rgba(37, 99, 235, 0.15)`).
- **Luminescent Border Glow:** Active evaluation nodes utilize dual-ring outlines: an inner sharp boundary (1px at 70% opacity) coupled with a faint external optical bloom (spread: 0, blur: 12px, 20% opacity) in the color of the node’s active accent (cyan, electric blue, or cyber purple).

## Shapes

The geometric framework balances humanized digital craft with sharp software precision:

- **Base Corner Radii:** Base interactive elements (inputs, single-line badges) utilize standard roundedness (`0.5rem`).
- **Containers & Arena Modules:** Cards, modal inspectors, and execution panels adopt `rounded-xl` (`1rem`) and `rounded-2xl` (`1.5rem`) outer boundaries. This smooth frame visually softens dense logic nodes and complex data matrices.
- **Pill Badges:** Certainty Factor chips and rule status indicators employ fully rounded pill shells (`rounded-full`) to immediately distinguish scalar telemetry from square operational inputs.

## Components

### Buttons
- **Primary Logic Action:** Electric blue fill (`#2563EB`), crisp white text, `rounded-xl`, subtle cyan top-edge highlight. On hover, triggers a smooth luminescence transition (`shadow-[0_0_20px_rgba(37,99,235,0.4)]`).
- **Secondary / Audit Button:** Dark slate surface (`#1E293B`), 1px outer ring in `#334155`, text in stark white. Active state triggers purple stroke inflection.
- **Ghost Utility Action:** Transparent background with slate-400 text, shifting to soft electric blue tint on interaction.

### Badges & Tags (Rule IDs & Certainty Factors)
- **Rule ID Chips:** Monospaced (`label-code`), structured with dark cyber-purple background (`rgba(139, 92, 246, 0.12)`), 1px stroke in `#8B5CF6`, text in crisp lilac (`#DDD6FE`).
- **Certainty Factor (CF) Gauges:** 
  - High Confidence (CF ≥ 0.8): Vibrant cyan fill overlay (`rgba(6, 182, 212, 0.15)`), border `#06B6D4`, text `#67E8F9`.
  - Moderate Confidence (0.5 ≤ CF < 0.8): Electric blue fill overlay (`rgba(37, 99, 235, 0.15)`), border `#3B82F6`, text `#93C5FD`.
  - Ambiguous / Conflict (CF < 0.5): Deep amber tint, indicating manual override or expert audit required.

### Cards & Decision Arenas
- **Modular Rule Card:** Built on `#0F172A` with `rounded-xl`, bordered by 1px `#1E293B`. Features an embedded header zone containing the Rule ID, an expandable clause list (`IF... AND... THEN`), and a footer housing the certainty slider.
- **Interactive Arena Node:** Nodes in the visual decision arena link dynamically with smooth 2px vector paths that ignite with an electric blue to cyan gradient when logic paths evaluate to true.

### Inputs & Controls
- **Condition Fields & Formula Bars:** Background `#0B1120`, embedded within `#0F172A` containers. Inset 1px stroke in `#334155`. On focus, transitions cleanly to 1px `#3B82F6` with an inner 2px ambient focus glow.
- **Certainty Slider:** Track rendered in deep neutral navy (`#1E293B`) with active fill dynamically shifting from cyan to electric blue; draggable thumb styled as a glowing cyan target with monospaced tooltip readout.