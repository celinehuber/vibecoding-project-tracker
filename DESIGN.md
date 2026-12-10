# Vibecoding Project Tracker — Design

**Status:** M12 visual redesign. Started from the **Cadence — Kanban Operations Design System** (Google Stitch export, light mode only) in M3, now restyled to a warm, soft, modern look.

**Why this file exists.** This tracker is your tool. It should look like *your* tool — not a generic Kanban with default Tailwind blue.

**Who owns this.** Cia. All color, font and radius tokens below are in `tailwind.config.js`; fonts are loaded in `index.html`.

---

## 1. Mood / vibe

A warm, soft, modern workspace: a warm off-white canvas, white tiles and cards with generous rounding and no hairlines, black pill actions, and soft color glows that only appear where a deadline needs attention.

**Principles**

- **Depth from contrast, not lines.** No hairline borders on cards, tiles or columns. Layers read through background contrast: canvas `#F4F3EF` → columns `#E9E8E3` → white cards.
- **Color only for due dates.** Type tags are colorless (feature and bug differ by inversion). The only color on the board is the soft corner glow + badge of a card's due state, and the matching summary tiles.
- **Black pills for action.** Primary actions ("Add task", "Copy context") are black pills; everything else is quiet text or soft fills.

References:

- The reference screenshot for the M12 redesign (warm canvas, corner gradients, lime AI avatars).
- Cadence (Google Stitch export) for type scale discipline and tabular numbers.

Anti-references — what we are explicitly **not** trying to look like:

- Default Tailwind blue, hairline-boxed enterprise boards, heavy drop shadows, glassmorphism, colored `border-l-4` side stripes, and full-bleed saturated card fills.

## 2. Color palette

All tokens live in `theme.extend.colors` in `tailwind.config.js`.

### Brand & surfaces

| Token | Hex | Where it shows up |
|---|---|---|
| `surface` | `#F4F3EF` | Page canvas; fill of borderless inputs |
| `column` | `#E9E8E3` | Kanban column tracks |
| `card` | `#FFFFFF` | Cards, summary tiles, deliverables tile, modal, driver pills |
| `line` | `#E5E4DF` | Feature-tag ring, empty progress segments (never a card border) |
| `brand` | `#1A1C1C` | Black pills: "Add task", "Copy context", toast |
| `on-brand` | `#FFFFFF` | Text on `brand` |
| `ink` | `#1A1C1C` | Titles and body text |
| `ink-muted` | `#3D3C40` | Descriptions, captions, counts (darkened so it stays ≥ 4.5:1 on the glows) |
| `done-action` | `#5F5E5A` | Copy pill and avatar on done cards |
| `avatar-ai` | `#D9D400` | Lime accent inside the character avatars (Cia's sparkle, Stitch's face). `avatar-ai-text` is no longer used |

### Task type (M6 `tag-style`)

Uppercase 13px semibold pill, top-left on the card. **Colorless — feature and bug differ by inversion.** On done cards both tags turn muted (transparent, `ink-muted` text, `line` ring).

| Token | Hex | When used |
|---|---|---|
| `feature` / `feature-tint` | `#1A1C1C` on `#FFFFFF` + `line` ring | FEATURE |
| `bug` / `bug-tint` | `#FFFFFF` on `#1A1C1C` | BUG (inverted) |

### Due-date states (M8 `due-tint`)

Shown as a **soft radial glow from the card's top-right corner over white** (`radial-gradient(circle at 100% 0%, COLOR 0%, transparent 60%)`, so the left and bottom half of each card stays white) plus a pill badge top-right. Every state has a text label.

| State | Rule | Glow | Badge |
|---|---|---|---|
| Calm | Due later than today | `due-calm-glow` `#CFE6DB` | "in {n} days" · `due-calm` `#0F5132` on `due-calm-tint` `#D9EDE3` |
| Warning | Due today (< 24 h) | `due-warning-glow` `#FFD27A` | "Due in {h} h" (hours to end of the due day) · `ink` on `due-warning` `#FBBF24` |
| Alarm | Past due | `due-alarm-glow-2` `#F78FB3` | "Overdue · {n} days" · `due-alarm` `#9F1239` on `due-alarm-tint` `#FBCFE0` |
| Neutral | Task is done (overrides the date) | none · card `due-neutral` `#F7F7F5` | "✓ Done" in `ink-muted`; title, text, tag muted, avatar `grayscale` |
| No due date | — | none, plain white | no badge |

The glow hex values are mirrored in `GLOWS` in `src/App.jsx` (inline style, because Tailwind can't build a multi-stop radial gradient from tokens). Keep both in sync.

### Summary tiles (M12)

| Tile | Content | Glow |
|---|---|---|
| Needs attention | open overdue + due-today count, "{n} overdue / {n} due today" | `attention-glow` `#FF8A65` → `#F78FB3` |
| On track | open tasks due in more than 2 days, text in `due-calm` `#0F5132` | `ontrack-glow` `#A8D5C2` |

### Legend

Next to the driver strip: 16px round dots with a soft radial gradient, each with a text label: "> 2 days" `#CFE6DB`→`#A8D5C2`, "< 24 h" `#FFE08A`→`#FBBF24`, "Overdue" `#F78FB3`→`#FF6B6B`, "Done" white with a 1px `legend-done` `#D6D5D0` border.

### Contrast ratios (WCAG)

All text is at least 4.5 : 1.

| Pair | Ratio |
|---|---|
| `ink` on `surface` | 15.4 : 1 |
| `ink-muted` on `surface` | 9.9 : 1 |
| `ink-muted` on `column` | 8.9 : 1 |
| `ink-muted` on `due-neutral` (done cards) | 10.2 : 1 |
| `ink-muted` on `#F78FB3` (overdue glow where descriptions sit) | 5.0 : 1 |
| `ink-muted` on `due-warning-glow` | 7.7 : 1 |
| `due-calm` on `due-calm-tint` | 7.7 : 1 |
| `ink` on `due-warning` | 10.3 : 1 |
| `due-alarm` on `due-alarm-tint` | 5.8 : 1 |
| `due-calm` on `ontrack-glow` | 5.8 : 1 |
| `feature` on white | 17.1 : 1 |
| `bug` on `bug-tint` (white on ink) | 17.1 : 1 |
| Avatars | Decorative and `aria-hidden`; the name next to them is the accessible label, so 3:1 graphic contrast is not required |
| white on `done-action` | 6.5 : 1 |
| `due-alarm` on white (inline errors) | 8.0 : 1 |

## 3. Typography

Fonts load via a Google Fonts `<link>` in `index.html` and map to Tailwind `fontFamily` keys.

| Role | Font | Tailwind | Why |
|---|---|---|---|
| Heading | Hanken Grotesk 600 / 700 | `font-heading` | Tight, confident grotesk for the big title, tiles, column headers and card titles. |
| Body | Mulish 400 / 600 | `font-sans` (default) | Soft, legible body copy and controls. |
| Monospace (prompt context, timestamps, IDs) | Source Code Pro 500 | `font-mono` | Structured look for the Markdown context field. |

Numbers and dates always use `tabular-nums` (counts, badges, the big tile numbers).

Sizes:

- Page title: 44 px / 700, tight tracking · tagline 18 px `ink-muted`
- Tile number: 96 px / 700 · tile heading 18 px / 600
- Section headings (Deliverables, column labels): 22 px / 600
- Card title: 22 px / 600 · description 16 px `ink-muted`, 2 lines max
- Driver pills: 18 px · legend 15 px
- Type tag / badges: 13–14 px / 600

### Radius

`tailwind.config.js` → `borderRadius`: `tile` 24px (summary tiles, deliverables, columns, modal) · `card` 20px (task cards, menus) · `field` 12px (all inputs, selects, textareas) · `input` 12px (menu items) · `full` (pills, Cia's avatar, badges) · AI avatars use `rounded-[26%]` to match their square art. `sm` / `DEFAULT` / `md` stay for small details.

## 4. Component principles

- **Canvas:** `surface`, 64px horizontal / 56px top padding on desktop.
- **Header:** "Vibe Tracker" 44px bold + tagline; "Add task" is a large black pill (px-7 py-4, 18px).
- **Top row:** grid `1fr 1fr 2fr`, 24px gap, white tiles, p-8, ~220px tall: Needs attention · On track · Deliverables.
- **Deliverables tile:** heading + "{n} / 4 linked", four progress segments top-right (`ink` when linked, `line` when empty), 2×2 grid of label + borderless `surface` input (h-14, "Paste link…"). The link status stays available to screen readers; "Open ↗" appears when linked.
- **Driver strip + legend:** one row, space-between. White pills with 40px avatar, name and open count. Each pill is a toggle button (`aria-pressed`) that filters the board to that teammate; pressed = `brand` pill with white text and a white ring around the avatar. Click again to show everyone. Column counts follow the filter; the summary tiles always count the whole board.
- **Columns:** `column` track, 24px radius, p-4, 24px gap, min-height 520px. Header: label + count in a white circle + a "+" button that opens "Add task" with that stage preset.
- **Cards:** white, 20px radius, no border, no shadow. Due glow + badge per §2. Bottom row: "Hand off…" as plain text (hover underline) and "Copy context" as a black pill (`done-action` on done cards). Hover lifts the card by 2px in 120ms (motion-safe only).
- **Modal:** centered white sheet, 24px radius, no border, borderless `surface` inputs with a 2px `ink` focus ring, black primary pill, soft `surface` secondary pill. Enters over 200ms.
- **Toast:** black pill at the bottom center, slides up + fades in (fade only with reduced motion), 2.5s.
- **No opacity on text.** Black pills darken to `brand-hover` `#3A3C3C` on hover instead of fading; done cards use solid `done-action` `#5F5E5A` with white text and solid `ink-muted` text.
- **Motion:** 120ms ease-out for hover, 200ms `cubic-bezier(0.2, 0, 0, 1)` for enter. `prefers-reduced-motion` is respected.
- **Empty states:** muted text inside the column — "No tasks in this stage".
- **Drag and drop:** cards are draggable (`cursor-grab`, 50% opacity while dragging). A column under the pointer shows a dashed 2px `ink` outline on `column-drop` `#DEDDD7`; dropping moves the task and shows "Moved to {stage}". Keyboard alternative: the status dropdown in the modal.
- **Equal card height:** title 1 line (ellipsis), description always reserves 3 lines and fades the last line only when it overflows; the action row is pinned to the bottom.

## 5. Voice / microcopy

Sentence case, direct and calm, no exclamation marks.

| Where | Text |
|---|---|
| "+" button label | Add task |
| Column "+" button (screen readers) | Add task to {stage} |
| Empty column placeholder | No tasks in this stage |
| Copy button | Copy context |
| Toast after copying | Copied to clipboard |
| Copy failed | Couldn't copy. Select the text and copy it manually. |
| Confirm-delete message | Delete this task? Its prompt context is deleted too. |
| Handoff button / toast | Hand off… · Handed off to {name} |
| Due badges | in {n} days · Due in {h} h · Overdue · {n} days · ✓ Done |
| Summary tiles | Needs attention · On track |
| Anchor input | Paste link… (status "No link yet" / "Linked" for screen readers) |

## 6. Logo / wordmark

- **Product name:** Vibe Tracker (matches PRD §11)
- **Wordmark style:** Just the name in Hanken Grotesk 700 at 44px, `ink` color, tight tracking, no icon.

## 7. Out of scope (this hackathon)

- A dark mode toggle. Light mode only.
- Multiple themes. One brand, applied consistently.
- Animations beyond 120ms hover/lift and 200ms modal/toast enter.
- A custom icon set. Use [Lucide icons](https://lucide.dev) if needed.

---

*DESIGN.md version: M12 redesign (from hackathon-starter v1)*

## Avatars

Character avatars replace initials. They are inline SVG (`Avatar` in `src/App.jsx`, viewBox 100×100), so they stay crisp at 24 (`xs`), 32 (`sm`, menus) and 40px (`md`, strip and cards). Always `aria-hidden`; the name is always shown as text, with "· AI" for AI teammates.

| Teammate | Shape | Base | Details |
|---|---|---|---|
| Cia (you) | circle | `#1A1C1C` | white winking face, pink cheeks `#E8919B`, lime sparkle `#D9D400` |
| Claude Code | rounded square | `#FFAE00` amber | ink terminal face `>_`, pale drop `#FFF3CF` |
| Codex | rounded square | `#F03272` pink | white glasses with ink rims, buck teeth |
| Google Stitch | rounded square | `#0F4C45` dark green | lime button eye, X eye and stitched mouth, pink thread `#F2A0B0` |

- Only the human is a circle, so human vs. AI also reads by shape, not just by the "· AI" label.
- Done cards: avatar gets `grayscale`, never opacity.
- A name outside `TEAM` falls back to an ink circle with white initials.

