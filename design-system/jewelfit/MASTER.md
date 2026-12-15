# JewelFit — UI UX Pro Max Design System

## Product context
Arabic-first, bilingual (Arabic/English) management workspace for body-measurement centers. Primary users are center owners, administrators, and specialists. Current stack: React 19, TypeScript, Vite, CSS, lucide-react. Preserve existing authentication, tenant boundaries, API behavior, and the current light theme.

## Visual direction
Clinical operations dashboard: calm, precise, trustworthy, clean, and efficient. Avoid decorative gradients, glass effects, excessive rounded cards, and unnecessary motion. Keep the existing teal identity and improve hierarchy rather than rebranding.

## Design tokens
- Background: #F4F7F6
- Surface: #FFFFFF
- Muted surface: #EDF4F1
- Primary: #287D77
- Primary hover: #216B66
- Text: #203F48
- Secondary text: #647D80
- Subtle text: #829697
- Border: #DFE9E5
- Focus: #43877F
- Radius: 8px / 12px / 16px
- Card shadow: 0 3px 14px rgba(32, 63, 72, .045)

## Typography
- Arabic: IBM Plex Sans Arabic
- English: Inter
- Body copy should generally be 13–14px minimum in dense management views; secondary metadata should remain readable at 12px.
- Headings should use clear hierarchy and comfortable line height.

## Layout and interaction
- Preserve RTL/LTR switching and use logical CSS properties such as inset-inline and margin-inline.
- Navigation and primary controls should provide at least 40–46px interaction height.
- Use visible keyboard focus rings on every interactive element.
- Maintain clear empty, loading, error, and success states.
- Keep cards and tables responsive; avoid horizontal overflow on narrow screens.
- Respect prefers-reduced-motion.
- Do not add sample customers, sample body measurements, or fabricated health metrics.

## Product and safety constraints
- No changes to authentication or authorization logic as part of visual work.
- No real customer or health data in fixtures.
- Do not claim K3B hardware integration until the vendor protocol and device access are verified.
- Do not publish or merge without explicit user approval.

## Review checklist
- Arabic RTL and English LTR
- Keyboard navigation and visible focus
- Contrast and text legibility
- 320px, 390px, tablet, and desktop layouts
- Loading / empty / error / success states
- No changes to API payloads, session handling, or tenant isolation
