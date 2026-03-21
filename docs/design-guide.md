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

Use inline SVGs (20x20, `fill="currentColor"`, `className="h-5 w-5"`).

Sidebar navigation icons:
- Dashboard: grid icon
- Releases: rocket icon
- Teams: people icon
- Services: cube icon
- Approvals: check-circle icon
- Environments: server icon
- Settings: cog icon
- Audit Log: document icon

Do NOT use emoji icons. Use simple SVG or text-based indicators.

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
