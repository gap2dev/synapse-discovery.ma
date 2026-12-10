# Design System — Synapse OS

**Version:** 1.0 · 09 Dec 2026
**Direction:** Futuristic enterprise SaaS — deep navy, controlled cyan/electric-blue accents,
precise typography, restrained glass, data-dense but calm.

---

## 1. Principles

1. **Credible, not decorative.** Every visual choice supports scanning and decisions.
2. **Depth through contrast, not noise.** Dark foundations, layered surfaces, hairline borders.
3. **Accent with intent.** Cyan/blue marks action, intelligence and live state — not everything.
4. **Data first.** Charts and tables are legible before they are beautiful.
5. **Motion is feedback.** 150–300ms, purposeful, disabled for reduced-motion users.
6. **Consistent density.** One spacing scale, one radius scale, one type scale.

## 2. Color tokens

| Token | Value | Use |
|---|---|---|
| `--bg-base` | `#060A12` | App background |
| `--bg-deep` | `#080D18` | Sidebar / wells |
| `--surface-1` | `#0C1322` | Cards |
| `--surface-2` | `#111A2C` | Raised / hover |
| `--surface-3` | `#17223A` | Inputs / selected |
| `--border` | `rgba(148,163,184,0.14)` | Hairlines |
| `--border-strong` | `rgba(148,163,184,0.28)` | Emphasis |
| `--text-primary` | `#E8EEF9` | Headings/body |
| `--text-secondary` | `#93A4BF` | Secondary |
| `--text-muted` | `#63748F` | Meta |
| `--accent` | `#22D3EE` | Primary action / live |
| `--accent-strong` | `#38BDF8` | Hover / gradient |
| `--blue` | `#3B82F6` | Links / secondary series |
| `--violet` | `#8B5CF6` | AI / intelligence |
| `--success` | `#34D399` | Healthy / approved |
| `--warning` | `#FBBF24` | Attention |
| `--danger` | `#F87171` | Risk / overdue |
| `--info` | `#60A5FA` | Informational |

Gradients: `linear-gradient(135deg, #22D3EE 0%, #3B82F6 100%)` for primary accents;
radial accent glow at ≤8% opacity for hero surfaces only.

**Note on light mode:** dark-first is the confirmed direction. A light theme is not part of
the prototype; tokens are structured so it can be added without rework.

### 2.1 Live themes (added without changing the original model)

The UI ships with four selectable palettes. **Midnight is the original appearance and the
default — the demo looks exactly as before until a theme is chosen.**

| Theme | Character |
|---|---|
| Midnight | Original deep-navy / cyan identity (unchanged) |
| Ocean | Slightly bluer navy with sky-blue accent |
| Forest | Deep green-navy with mint accent |
| Daylight | Light surfaces with dark text for bright rooms |

Themes are implemented purely as token overrides in `app/src/index.css`
(`:root[data-theme='…']`) and are switched by `app/src/components/Theme.tsx`. They live
outside business state (`localStorage` key `synapse-os-theme-v1`), so switching or resetting
demo data never changes the palette, and changing the palette never touches demo data.
The control is available in the header (compact swatches) and in Settings → Interface
language → Appearance. To add a palette, copy one token block, give it a new `data-theme`
value, add its ID to `THEME_IDS` and its label to both dictionaries.

## 3. Typography

| Role | Face | Size / line | Weight |
|---|---|---|---|
| Display | Space Grotesk Variable | 30–44 / 1.1 | 600 |
| Page title | Space Grotesk | 24–28 / 1.2 | 600 |
| Section | Inter | 16–18 / 1.4 | 600 |
| Body | Inter Variable | 14 / 1.55 | 400 |
| Small | Inter | 12–13 / 1.45 | 400–500 |
| Overline / label | Inter | 10–11 / 1.2, +0.14em, uppercase | 600 |
| Numeric | Inter tabular | 13–28 | 500–600 |

Fonts bundled locally (`@fontsource-variable`) — no runtime network dependency.

## 4. Spacing & layout

- Scale: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64.
- Radius: `sm 8`, `md 12`, `lg 16`, `xl 20`, `full`.
- Sidebar: 264px expanded, 72px rail on tablet, overlay on mobile.
- Content max-width: 1600px, 24–32px gutters.
- Grid: 12 columns desktop, 8 tablet, 4 mobile.
- Cards: 1px border, surface-1, subtle inner highlight, 16–20px padding.

## 5. Components

| Component | Rules |
|---|---|
| Button | primary (gradient cyan→blue), secondary (surface + border), ghost, danger; 36/40/44px; icon support; loading state |
| Badge / StatusPill | semantic colour + dot; uppercase 10px; never colour-only — always text |
| Card | surface-1, hairline border, optional accent edge for emphasis |
| Stat | overline label, large tabular number, delta, contextual caption |
| Progress | 6px track, gradient fill, label optional; colour by health |
| Table | sticky header, 44px rows, hover surface, right-aligned numerics |
| Tabs | underline accent, keyboard navigable, count badges |
| Drawer / Modal | right drawer for records; modal for confirmations; focus trap; Esc closes |
| Input / Select | surface-3, hairline, accent focus ring |
| Avatar | initials fallback, deterministic tint |
| Tooltip | 200ms delay, dark surface, concise |
| EmptyState | icon, title, explanation, primary action |
| Toast | bottom-right, semantic icon, auto-dismiss 4s |
| DemoBadge | amber outline — "Illustrative" / "Simulated" / "Demo" |
| Command palette | ⌘K, fuzzy list, grouped results, keyboard nav |

## 6. Status language

| Domain | Values |
|---|---|
| Project health | on-track, attention, at-risk |
| Project phase | intake, definition, planning, design, procurement, execution, handover, closed |
| Task | todo, in-progress, blocked, done |
| Document | draft, in-review, approved, superseded |
| Action | open, in-progress, blocked, done, overdue (derived) |
| Issue | open, investigating, mitigated, closed |
| Risk | open, monitoring, mitigated, accepted, closed |
| Decision | pending, approved, rejected, deferred |
| Run | completed, in-progress, failed, awaiting-approval |

Every status has label, tone and optional dot in one mapping module — never ad-hoc colours.

## 7. Data visualisation

- Palette: cyan, blue, violet, teal, amber, slate — max 6 series.
- Gridlines `rgba(148,163,184,0.10)`; axis text `--text-muted` 11px.
- No 3D, no shadows on marks, no chartjunk.
- Tooltips on dark elevated surface with hairline border.
- Always pair colour with labels/legend; accessible contrast.
- Illustrative-data footnote on financial and progress charts.

## 8. Navigation model

- **Primary sidebar**, grouped:
  - Overview: Executive, Portfolio
  - Operations: Documents, Stakeholders, Workflows, Approvals
  - Intelligence: AI Workspace, Automation
  - Governance: Reports & Audit, Organization, Administration
- **Topbar**: breadcrumb/context, global search, notifications, language, org switcher, avatar.
- **Project workspace**: sticky project header + horizontal tabs.
- **Cross-links**: every KPI, alert and activity item links to its source record.
- Max depth: platform → org → project → tab → record drawer.

## 9. Responsive behaviour

| Breakpoint | Behaviour |
|---|---|
| ≥1280 | Full sidebar, multi-column grids, side drawers |
| 1024–1279 | Sidebar rail/icons or collapsible, 2-column |
| 768–1023 | Overlay sidebar, stacked cards, horizontal scroll tables |
| <768 | Overlay sidebar, single column, full-screen drawers, condensed header |

Tables become scroll containers with sticky first column; no horizontal page scroll.

## 10. Motion

- Page enter: 12px rise + fade, 220ms ease-out.
- Overlay: slide-in 240ms; backdrop fade 160ms.
- Hover: 120ms colour/border transitions.
- Progress/chart: 500ms ease-out on mount.
- `prefers-reduced-motion`: disable transforms and non-essential animation.

## 11. Localization strategy

- Single typed dictionary per locale (`en.ts`, `fr.ts`) with nested keys.
- `t('nav.portfolio')`; interpolation `t('x.count', { n })`.
- Locale stored in state + `localStorage`; `<html lang>` updated.
- Dates/numbers/currency via `Intl` with `en-GB` / `fr-MA` and MAD.
- Status labels, empty states, toasts, demo labels and seeded narrative content translated.
- Proper nouns (project names, organisations, people) remain untranslated.
- No duplicated page trees; no machine-translation at runtime.

## 12. Accessibility

- Visible focus ring (2px accent, 2px offset).
- Semantic landmarks, `aria-current` on navigation, labelled icon buttons.
- Dialogs: focus trap, Esc, restore focus.
- Minimum 4.5:1 for body text; 3:1 for large text and UI boundaries.
- Status never conveyed by colour alone.
- Keyboard: all interactive controls reachable; ⌘K palette.
