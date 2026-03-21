# ReleaseManageOS Design Guide

## Brand & Identity

- **Product name**: ReleaseManageOS
- **Tagline**: "Full-lifecycle release management"
- **Personality**: Professional, clean, efficient, trustworthy
- **Target users**: Engineering leaders, release managers, product managers

---

## Color Palette

Modern dark sidebar + light content area design.

### Core Colors

| Token            | Value     | Usage                          |
|------------------|-----------|--------------------------------|
| Primary          | `#4F46E5` | Actions, links, active states  |
| Primary hover    | `#4338CA` | Hover state for primary        |
| Sidebar bg       | `#0F172A` | Sidebar background (slate-900) |
| Sidebar text     | `#FFFFFF` / `#94A3B8` | Active / inactive nav text |
| Content bg       | `#F8FAFC` | Main content area (slate-50)   |
| Surface          | `#FFFFFF` | Cards, modals, dropdowns       |
| Text primary     | `#0F172A` | Headings (slate-900)           |
| Text secondary   | `#475569` | Body text (slate-600)          |
| Text muted       | `#94A3B8` | Captions, placeholders (slate-400) |
| Border           | `#E2E8F0` | Card/table borders (slate-200) |

### Semantic Colors

| Token   | Value     | Tailwind      | Usage                |
|---------|-----------|---------------|----------------------|
| Success | `#10B981` | emerald-500   | Deployed, passing    |
| Warning | `#F59E0B` | amber-500     | Testing, attention   |
| Danger  | `#F43F5E` | rose-500      | Errors, destructive  |
| Info    | `#0EA5E9` | sky-500       | Informational        |

---

## Status Colors (Release-specific)

Each status uses a light background + dark text combination for badge display.

| Status          | Background      | Text            | Dot Color       |
|-----------------|-----------------|-----------------|-----------------|
| DRAFT           | `slate-100`     | `slate-600`     | `slate-400`     |
| PLANNING        | `sky-100`       | `sky-700`       | `sky-500`       |
| IN_DEVELOPMENT  | `indigo-100`    | `indigo-700`    | `indigo-500`    |
| CODE_FREEZE     | `violet-100`    | `violet-700`    | `violet-500`    |
| TESTING         | `amber-100`     | `amber-700`     | `amber-500`     |
| STAGING         | `orange-100`    | `orange-700`    | `orange-500`    |
| READY           | `emerald-100`   | `emerald-700`   | `emerald-500`   |
| DEPLOYING       | `cyan-100`      | `cyan-700`      | `cyan-500`      |
| DEPLOYED        | `green-100`     | `green-700`     | `green-500`     |
| ROLLED_BACK     | `rose-100`      | `rose-700`      | `rose-500`      |
| CANCELLED       | `slate-100`     | `slate-400`     | `slate-300`     |

### Tailwind class map

```tsx
const STATUS_COLORS: Record<string, { badge: string; dot: string }> = {
  DRAFT:          { badge: "bg-slate-100 text-slate-600",   dot: "bg-slate-400"   },
  PLANNING:       { badge: "bg-sky-100 text-sky-700",       dot: "bg-sky-500"     },
  IN_DEVELOPMENT: { badge: "bg-indigo-100 text-indigo-700", dot: "bg-indigo-500"  },
  CODE_FREEZE:    { badge: "bg-violet-100 text-violet-700", dot: "bg-violet-500"  },
  TESTING:        { badge: "bg-amber-100 text-amber-700",   dot: "bg-amber-500"   },
  STAGING:        { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500"  },
  READY:          { badge: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  DEPLOYING:      { badge: "bg-cyan-100 text-cyan-700",     dot: "bg-cyan-500"    },
  DEPLOYED:       { badge: "bg-green-100 text-green-700",   dot: "bg-green-500"   },
  ROLLED_BACK:    { badge: "bg-rose-100 text-rose-700",     dot: "bg-rose-500"    },
  CANCELLED:      { badge: "bg-slate-100 text-slate-400",   dot: "bg-slate-300"   },
}
```

---

## Typography

- **Font**: System font stack — `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Page titles**: `text-2xl font-semibold text-slate-900`
- **Section headers**: `text-lg font-medium text-slate-900`
- **Card headers**: `text-base font-semibold text-slate-900`
- **Body text**: `text-sm text-slate-600`
- **Labels / captions**: `text-xs uppercase tracking-wide text-slate-500 font-medium`
- **Monospace (versions, IDs)**: `font-mono text-sm`

---

## Component Patterns

### Cards

```
rounded-xl border border-slate-200 bg-white shadow-sm
```

Inner padding: `p-5` or `p-6`.

### Badges / Pills

```
rounded-full px-2.5 py-0.5 text-xs font-medium
```

### Buttons

| Variant   | Classes |
|-----------|---------|
| Primary   | `bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors` |
| Secondary | `bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg px-4 py-2 text-sm font-medium transition-colors` |
| Danger    | `bg-rose-600 hover:bg-rose-700 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors` |
| Ghost     | `text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg px-3 py-2 text-sm font-medium transition-colors` |

### Tables

- Container: `rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden`
- Header row: `bg-slate-50`
- Header cells: `px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500`
- Body cells: `px-6 py-4 text-sm`
- Row hover: `hover:bg-slate-50 transition-colors`
- No heavy row borders; use `divide-y divide-slate-100`

### Inputs

```
rounded-lg border border-slate-300 px-3 py-2 text-sm
focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none
placeholder:text-slate-400
```

### Sidebar Nav Items

```
rounded-lg px-3 py-2 text-sm font-medium transition-colors
```

- Default: `text-slate-400 hover:bg-slate-800/50 hover:text-white`
- Active: `bg-slate-800 text-white`

---

## Layout Principles

1. **Sidebar**: Fixed left, `w-64`, `bg-slate-900`
2. **Main area**: Flex column with top header bar (`h-14`, `bg-white`, `border-b border-slate-200`)
3. **Content**: `bg-slate-50 p-6`
4. **Content max-width**: Full width for tables/dashboards; `max-w-4xl` for forms and detail pages
5. **Spacing**: `gap-6` (24px) between major sections
6. **Card padding**: `p-5` or `p-6`

---

## Iconography

Use inline SVGs with `fill="currentColor"` and **explicit `width`/`height` HTML attributes**.

### CRITICAL: Tailwind v4 SVG Sizing

**DO NOT** use Tailwind utility classes (`h-5 w-5`, `h-4 w-4`) to size SVGs.
Tailwind CSS v4 utility classes do not reliably constrain inline SVGs — icons will render at full container size, breaking the entire layout.

**ALWAYS** use explicit HTML attributes:

```tsx
// CORRECT
<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0 text-slate-400">

// WRONG — will render at massive size in Tailwind v4
<svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-slate-400">
```

### Standard Icon Sizes

| Context             | width/height | Example                     |
|---------------------|-------------|------------------------------|
| Sidebar nav icons   | `20` / `20` | Navigation menu items        |
| Stat card icons     | `20` / `20` | Dashboard stat cards         |
| Inline text icons   | `16` / `16` | Inside buttons, table cells  |
| Small indicators    | `14` / `14` | Calendar, metadata labels    |
| Large empty state   | `24` / `24` | Empty state illustrations    |
| Logo mark           | `18` / `18` | Sidebar logo                 |

### Icon Style

- Source: Heroicons (solid, 20x20 viewBox)
- Always add `className="shrink-0"` to prevent flex compression
- Color via `text-{color}` Tailwind class on the SVG
- Do NOT use emoji icons. Use simple SVG or text-based indicators.

### Sidebar Navigation Icons

- Dashboard: grid icon
- Releases: rocket/pen icon
- Teams: people icon
- Services: cube icon
- Approvals: check-circle icon
- Environments: server icon
- Settings: cog icon
- Audit Log: document icon

---

## Empty States

- Centered layout with illustration placeholder area
- Title: `text-lg font-medium text-slate-900`
- Description: `text-sm text-slate-500 mt-1`
- CTA button below: Primary button style
- Copy should be friendly and encouraging

Example:
```
No releases yet
Get started by creating your first release.
[Create Release]  (primary button)
```

---

## Data Density

- Tables should be compact but readable (py-4 for rows)
- Use color-coded badges and dots to convey status at a glance
- Important metrics should be displayed as large numbers in stat cards
- Use consistent formatting for dates: "Mar 21, 2026"
- Show relative time where appropriate: "2 days ago"

---

## UX Agent Workflow

The UX agent is responsible for design quality across the entire platform. Every UI feature goes through this process.

### 1. Pre-Implementation: Design Phase

Before any UI work begins:
- Review the feature requirements with the Product agent
- Create a design specification (layout, components, interactions)
- Reference this design guide for consistency
- Identify which existing components can be reused
- Document the design in the PR description or a design doc

### 2. Implementation: Handoff to Frontend

- Frontend agent implements based on the design spec
- UX agent is available for questions during implementation
- Any deviations from the design must be discussed with UX agent

### 3. Post-Implementation: Visual Verification

After implementation, the UX agent **must capture and review screenshots** before the feature can be merged.

#### Screenshot Capture

Use the Playwright screenshot script:

```bash
# Capture all pages (uses BASE_URL env var, defaults to localhost:3000)
BASE_URL=http://localhost:3000 npx tsx scripts/capture-screenshots.ts
```

Screenshots are saved to `screenshots/` (gitignored).

To add new pages, edit `scripts/capture-screenshots.ts` and add entries to the `pages` array.

#### Verification Checklist

The UX agent reviews each screenshot against this checklist:

**Layout**
- [ ] Sidebar renders at correct width (w-64) with proper dark background
- [ ] Icons are properly sized (not blown up, not missing)
- [ ] Content area has correct background (slate-50) and padding
- [ ] Cards have consistent border radius (rounded-xl) and shadow (shadow-sm)
- [ ] No horizontal scrollbar on standard viewport (1440px)

**Typography**
- [ ] Page titles use `text-2xl font-semibold`
- [ ] Body text is readable (text-sm, not too small, not too large)
- [ ] Monospace used for versions and IDs
- [ ] No text overflow or truncation issues

**Colors**
- [ ] Status badges use the correct color mapping (see Status Colors section)
- [ ] Primary actions use indigo-600
- [ ] Destructive actions use rose-600
- [ ] No jarring color combinations

**Components**
- [ ] Buttons have consistent styling across pages
- [ ] Form inputs have proper focus states
- [ ] Tables use consistent header/row styling
- [ ] Empty states are friendly and have CTAs

**Responsiveness**
- [ ] Page renders correctly at 1440px (primary target)
- [ ] No broken layouts at 1280px
- [ ] Cards stack properly on smaller viewports

**Interactions**
- [ ] Hover states are visible on interactive elements
- [ ] Links are distinguishable from plain text
- [ ] Loading states exist where data is fetched

### 4. Known Pitfalls

Issues the UX agent has encountered and must watch for:

| Issue | Root Cause | Prevention |
|-------|-----------|------------|
| SVG icons render at massive size | Tailwind v4 `h-X w-X` classes don't constrain SVGs | Always use explicit `width`/`height` HTML attributes |
| `.next` cache causes stale renders | OneDrive symlink issues | Run `rm -rf .next` before dev server restart |
| Stale server on wrong port | Old process still running on port 3000 | Kill old process or use the new port |
| Non-standard Tailwind classes | e.g. `h-4.5` doesn't exist in Tailwind v4 | Only use standard spacing scale or `w-[Xpx]` arbitrary values |

---

## Design Tokens Reference (Quick Copy)

```tsx
// Card
"rounded-xl border border-slate-200 bg-white shadow-sm"

// Button Primary
"bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors"

// Input
"rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"

// Badge
"rounded-full px-2.5 py-0.5 text-xs font-medium"

// SVG Icon (20x20)
'<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">'

// Table header
"px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500"

// Table cell
"px-6 py-4 text-sm"
```
