# Vibecoding Project Tracker — Design

**Status:** Filled in for M3 `design-done`. Based on the **Cadence — Kanban Operations Design System** (Google Stitch export, light mode only).

**Why this file exists.** This tracker is your tool. It should look like *your* tool — not a generic Kanban with default Tailwind blue.

**Who owns this.** Cia. All color, font and radius tokens below are already in `tailwind.config.js`; fonts are loaded in `index.html`.

---

## 1. Mood / vibe

A crisp, calm operations workspace: warm off-white canvas, white cards with hairline borders and ink actions, where color is used only to signal meaning.

**Principle: color only where action is needed.** Type tags are colorless (feature and bug differ by inversion). Color on the board is reserved for due-date states only: a card that needs attention gets a very soft tint, a matching border and a badge (due today / overdue). Primary actions are ink.

References:

- Cadence — Kanban Operations Design System (Google Stitch export): minimalism + modern productivity, tonal surface layering instead of shadows.
- Operational Kanban boards with tabular metrics, micro-uppercase category tags and small semantic status dots.
- Warm stone neutrals (`#F9F9F8` canvas, `#F4F4F3` column tracks, `#FFFFFF` cards) with near-black ink for primary actions.

Anti-references — what we are explicitly **not** trying to look like:

- Default Tailwind blue, loud pastel card fills, heavy drop shadows, blur/glassmorphism, thick colored `border-l-4` side stripes, and red/blue/brown status colors.

## 2. Color palette

All tokens live in `theme.extend.colors` in `tailwind.config.js` under exactly these names (e.g. `bg-surface`, `text-ink-muted`, `bg-feature-tint`, `bg-due-alarm`).

### Brand & surfaces

| Token | Hex | Where it shows up |
|---|---|---|
| `brand` | `#000000` | Primary actions ("Add task" pill), active pills, focus rings |
| `on-brand` | `#FFFFFF` | Text and icons on `brand` |
| `accent` | `#5B21B6` | Links, active/selected highlights, assignee highlight |
| `surface` | `#F9F9F8` | Page background (Level 0 canvas) |
| `column` | `#F4F4F3` | Kanban column tracks, anchor strip (Level 1) |
| `card` | `#FFFFFF` | Task cards, anchor cards, modal, top bar (Level 2) |
| `line` | `#E2E2E2` | 1px hairline borders and dividers |
| `ink` | `#1A1C1C` | Body text, headings |
| `ink-muted` | `#47464B` | Captions, dates, counts, secondary labels |
| `avatar-ai` | `#EDE9FE` | Background of the AI teammate 1 avatar |
| `avatar-ai-text` | `#5B21B6` | Initials on `avatar-ai` |
| `due-calm` | `#15803D` | "Linked" dot on deliverable anchors (M11), always next to the text "Linked" |

### Task type (M6 `tag-style`)

Shown as a small uppercase tag (10px bold, `rounded-sm`, ✦ / flag icon), never as a colored side stripe. **Type tags are colorless:** feature and bug differ by inversion, not by color. On done cards both tags turn muted (`due-neutral` bg, `ink-muted` text).

| Token | Hex | When used |
|---|---|---|
| `feature` | `#1A1C1C` | Tag text / icon for `feature` (ink) |
| `feature-tint` | `#EEEEED` | Tag background for `feature` (light gray) |
| `bug` | `#FFFFFF` | Tag text / icon for `bug` (white) |
| `bug-tint` | `#1A1C1C` | Tag background for `bug` (ink — the inverted tag) |

### Due-date states (M8 `due-tint`)

| State | Tokens | Rule |
|---|---|---|
| Calm | `due-calm-tint` `#FFFFFF` · `line` border | Due in 24 h or more (or no due date) · white card, date as plain `ink-muted` text (e.g. "Dec 13"), no colored badge |
| Warning | `due-warning-tint` `#FFF7ED` · `due-warning-border` `#FDBA74` · dot `due-warning` `#EA580C` | Due today (< 24 h) · softly tinted card + border · badge: `due-warning` dot + "Due today" in `ink`, white bg, rounded-full |
| Alarm | `due-alarm-tint` `#FEF2F2` · `due-alarm-border` `#FCA5A5` · badge `due-alarm` `#B91C1C` | Past due · softly tinted card + border · badge "Overdue", white text on `due-alarm`, rounded-full |
| Neutral | `due-neutral` `#F4F4F3` · `line` border | Task is done (overrides the date) · title, meta and type tags in `ink-muted`, "✓ Done" |

**Due state is the only color on the board.** Cards get a very soft whole-card tint plus a matching border; type tags stay colorless. Text on every card stays `ink` (done cards: `ink-muted`). The card background transitions in 120ms (`duration-state`, motion-safe only).

**Rule:** `due-warning` `#EA580C` is only used as a dot next to a text label, never for text or borders on its own.

### Contrast ratios (WCAG)

| Pair | Ratio |
|---|---|
| `ink` on `surface` | 16.2 : 1 |
| `ink-muted` on `card` | 9.4 : 1 |
| `feature` on `feature-tint` (ink on `#EEEEED`) | 14.7 : 1 |
| `bug` on `bug-tint` (white on `#1A1C1C`) | 17 : 1 |
| `avatar-ai-text` on `avatar-ai` | 7.6 : 1 |
| `ink` on `due-warning-tint` `#FFF7ED` | 16.1 : 1 |
| `ink` on `due-alarm-tint` `#FEF2F2` | 15.6 : 1 |
| `ink` on `due-neutral` `#F4F4F3` | 15.6 : 1 |
| `ink-muted` on `due-neutral` (done cards) | 8.5 : 1 |
| white on `due-alarm` | 6.5 : 1 |
| `due-warning` on white | 3.6 : 1 — dot next to a text label only, see rule above |

Ink on every due tint is above 15 : 1.

## 3. Typography

Fonts load via a Google Fonts `<link>` in `index.html` and map to Tailwind `fontFamily` keys.

| Role | Font | Tailwind | Why |
|---|---|---|---|
| Heading | Hanken Grotesk 600 / 700 | `font-heading` | Crisp, tightly tracked grotesk that keeps titles and column headers compact and confident. |
| Body | Mulish 400 / 600 | `font-sans` (default) | Highly legible at small sizes for task summaries, labels and form controls. |
| Monospace (prompt context, timestamps, IDs) | Source Code Pro 500 | `font-mono` | Clear, structured look for prompt context, task IDs and timestamps. |

Numbers and dates always use `tabular-nums` (column counts, due dates, timestamps) so they align vertically.

Sizes (from Cadence):

- Page title: 24 px / 600, Hanken Grotesk, −0.4px tracking
- Section / column header: 15 px / 600, Hanken Grotesk
- Card title: 13–15 px / 600, Hanken Grotesk
- Body: 13 px / 400, Mulish
- Caption / meta: 12 px / 400, Mulish, `ink-muted`
- Micro tag: 10 px / 700 uppercase, 0.5px tracking

### Radius

`tailwind.config.js` → `borderRadius`: `sm` 4px (tags, checkboxes) · `DEFAULT` 8px (cards, inputs, inner boxes) · `md` 12px (columns, anchor cards, modal) · `full` 9999px (pills, primary buttons, avatars).

## 4. Component principles

- **Columns:** `column`-colored tracks with 12px radius (`rounded-md`), 12–16px gap between columns.
- **Cards:** White (`card`) with a 1px hairline and 8px radius, no shadows. When action is needed the whole card takes a very soft due tint with a matching border (`due-warning-*` / `due-alarm-*`). Done cards sit back on `due-neutral` with muted text.
- **Tags & status:** Type and status are shown with small uppercase tags (4px radius) and dots that always carry a text label — never with colored side stripes. Type tags are colorless (gray vs. inverted ink); color on the board is reserved for due-date states.
- **Buttons:** Primary actions are black (`brand`) pill buttons (`rounded-full`) with white text; secondary actions are white with a `line` border.
- **Modal:** Centered white card, 12px radius, hairline border, enters over 200ms with `cubic-bezier(0.2, 0, 0, 1)`.
- **Motion:** Hover states transition in 120ms ease-out; modals enter in 200ms. Nothing loops or bounces. `prefers-reduced-motion` is respected (use `motion-safe:` / `motion-reduce:` variants).
- **Empty states:** Muted `ink-muted` text inside the column track — "No tasks in this stage".
- **Drag affordance:** None for now — tasks move via a status dropdown in the modal.

## 5. Voice / microcopy

Sentence case, direct and calm, no exclamation marks.

| Where | Text |
|---|---|
| "+" button label | Add task |
| Empty column placeholder | No tasks in this stage |
| Copy button | Copy as Prompt Context |
| Toast after "Copy as Prompt Context" | Copied to clipboard |
| Confirm-delete message | Delete this task? Its prompt context is deleted too. |
| Handoff toast (M7 `task-owner`) | Handed off to {name} |
| Due labels | Overdue · Due today · ✓ Done |
| Anchor without URL (M11) | No link yet |

## 6. Logo / wordmark

- **Product name:** Vibe Tracker (matches PRD §11)
- **Wordmark style:** Just the name in Hanken Grotesk 700, `ink` color, no icon.

## 7. Out of scope (this hackathon)

- A dark mode toggle. Light mode only.
- Multiple themes. One brand, applied consistently.
- Animations beyond 120ms hover and 200ms modal/toast enter.
- A custom icon set. Use [Lucide icons](https://lucide.dev) if needed.

---

*DESIGN.md version: hackathon-starter v1 · filled in for M3*
