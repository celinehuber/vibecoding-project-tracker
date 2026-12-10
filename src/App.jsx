import { useState, useEffect, useRef } from 'react';

/**
 * Vibecoding Project Tracker — starter scaffold.
 *
 * This file is intentionally almost empty. The boilerplate (Vite, React,
 * Tailwind) is configured for you, plus a few shared constants and a
 * localStorage helper. Everything visible on screen, you build.
 *
 * Where to start (build sequence in Phase 3):
 *   - M4  data-model    : render the four columns and the task cards below.
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  context       : a curated Context briefing field on the modal.
 *   - M10 copy-prompt   : a "Copy as Prompt Context" button that serializes the task + context.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
 *
 * Search the file for `TODO M<n>` to find the right hook for each milestone.
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

// Replace these placeholders with your name and your AI teammates from PRD §8 before M4.
// They become the only valid values for `Task.assignee`.
export const TEAM = ['Cia', 'Claude Code', 'Codex', 'Google Stitch'];

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

// ---------------------------------------------------------------------------
// M4 data-model
// ---------------------------------------------------------------------------

/** ISO 'YYYY-MM-DD' for today + `offset` days (local time). */
function isoDate(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Seed tasks so the board isn't empty on first load. Dates are relative to today. */
const SEED_TASKS = [
  {
    id: 'seed-hero-copy',
    title: 'Hero copy',
    description: 'Write the headline and subline for the portfolio landing page.',
    type: 'feature',
    status: 'todo',
    assignee: TEAM[0],
    dueDate: isoDate(3),
    createdDate: isoDate(-1),
  },
  {
    id: 'seed-fix-nav',
    title: 'Fix nav',
    description: 'Mobile menu does not close after tapping a link.',
    type: 'bug',
    status: 'in-progress',
    assignee: TEAM[1],
    dueDate: isoDate(0),
    createdDate: isoDate(-2),
  },
  {
    id: 'seed-about-page',
    title: 'About page',
    description: 'Short bio, photo and a list of tools I vibecode with.',
    type: 'feature',
    status: 'review',
    assignee: TEAM[2],
    dueDate: isoDate(-1),
    createdDate: isoDate(-4),
  },
  {
    id: 'seed-prd-done',
    title: 'PRD done',
    description: 'Review the PRD, fill in the TODOs and tag prd-done.',
    type: 'feature',
    status: 'done',
    assignee: TEAM[0],
    dueDate: isoDate(-2),
    createdDate: isoDate(-3),
  },
];

/** 'YYYY-MM-DD' → 'Dec 12' (no timezone shift). */
function formatShortDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** 'Claude Code' → 'CC', 'Cia' → 'CI'. */
function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

// ---------------------------------------------------------------------------
// M6 tag-style
// ---------------------------------------------------------------------------

/** Visual config per task type. Type is shown only through the tag, never a side stripe. */
const TYPE_STYLES = {
  feature: {
    label: 'Feature',
    // White pill, ink text, subtle ring.
    tag: 'bg-feature-tint text-feature ring-1 ring-inset ring-line',
    icon: <span aria-hidden="true">✦</span>,
  },
  bug: {
    label: 'Bug',
    // Inverted: ink pill, white text.
    tag: 'bg-bug-tint text-bug',
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
        <path d="M5 2h1.5v20H5zM8 3h11l-2.5 4.5L19 12H8z" />
      </svg>
    ),
  },
};

const tagBase =
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold uppercase leading-4 tracking-[0.04em]';

/** Uppercase type pill (FEATURE / BUG). Reused on cards and in the modal. */
function TypeTag({ type, muted = false }) {
  const style = TYPE_STYLES[type] ?? TYPE_STYLES.feature;
  return (
    <span className={`${tagBase} ${muted ? 'bg-transparent text-ink-muted ring-1 ring-inset ring-line' : style.tag}`}>
      {style.icon}
      {style.label}
    </span>
  );
}

/** Feature / Bug toggle buttons for the modal. Arrow keys switch between them. */
function TypeToggle({ value, onChange, labelledBy }) {
  const types = Object.keys(TYPE_STYLES);
  const refs = useRef({});

  function onKeyDown(e) {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const next = types[(types.indexOf(value) + dir + types.length) % types.length];
    onChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div role="group" aria-labelledby={labelledBy} className="mt-1.5 flex gap-2" onKeyDown={onKeyDown}>
      {types.map((type) => {
        const style = TYPE_STYLES[type];
        const pressed = value === type;
        return (
          <button
            key={type}
            ref={(el) => (refs.current[type] = el)}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(type)}
            className={`${tagBase} h-12 flex-1 justify-center transition-colors duration-state ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none ${
              pressed ? style.tag : 'bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {style.icon}
            {style.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// M7 task-owner
// ---------------------------------------------------------------------------

/** TEAM[0] is the human; everyone after is an AI teammate. */
function isAI(name) {
  return TEAM.indexOf(name) > 0;
}

/** Avatar look: you = black with white initials, AI teammates = lime with ink initials. */
function avatarStyle(name) {
  return isAI(name) ? 'bg-avatar-ai text-avatar-ai-text' : 'bg-brand text-on-brand';
}

function Avatar({ name, size = 'md', muted = false }) {
  const sizes = {
    md: 'h-10 w-10 text-[13px]', // 40px
    sm: 'h-8 w-8 text-[11px]',
  };
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${sizes[size]} ${
        muted ? 'bg-done-action text-on-brand' : avatarStyle(name)
      }`}
    >
      {initials(name)}
    </span>
  );
}

/** "Name · AI" so AI vs. human is not shown by color alone. */
function AssigneeName({ name, className = '' }) {
  return (
    <span className={className}>
      {name}
      {isAI(name) && <span className="text-ink-muted"> · AI</span>}
    </span>
  );
}

/** "Hand off to…" button + compact menu. Esc / outside click close it. */
function HandOff({ task, onHandOff }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);
  const options = TEAM.filter((name) => name !== task.assignee);
  const menuId = `handoff-menu-${task.id}`;

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    function onPointer(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function onMenuKeyDown(e) {
    const items = itemRefs.current.filter(Boolean);
    const i = items.indexOf(document.activeElement);
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move) {
      e.preventDefault();
      items[(i + move + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  function choose(name) {
    setOpen(false);
    onHandOff(task, name);
    triggerRef.current?.focus();
  }

  return (
    <div ref={wrapRef} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Hand off ${task.title} to…`}
        onClick={() => setOpen((o) => !o)}
        className="whitespace-nowrap rounded-full py-2 text-[16px] font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Hand off…
      </button>
      {open && (
        <ul
          id={menuId}
          role="menu"
          aria-label="Hand off to"
          onKeyDown={onMenuKeyDown}
          className="absolute bottom-full left-0 z-20 mb-2 min-w-[13rem] rounded-card bg-card p-2 shadow-[0_12px_32px_-12px_rgba(26,28,28,0.25)]"
        >
          {options.map((name, i) => (
            <li key={name} role="none">
              <button
                ref={(el) => (itemRefs.current[i] = el)}
                type="button"
                role="menuitem"
                onClick={() => choose(name)}
                className="flex w-full items-center gap-3 rounded-input px-2 py-2 text-left text-[15px] text-ink transition-colors duration-state ease-out hover:bg-surface focus:bg-surface focus:outline-none motion-reduce:transition-none"
              >
                <Avatar name={name} size="sm" />
                <AssigneeName name={name} className="whitespace-nowrap font-semibold" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Bottom-center confirmation toast. */
function Toast({ message }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      className={`rounded-full bg-brand px-6 py-3 text-[16px] font-semibold text-on-brand transition-opacity duration-enter ease-enter motion-safe:transition motion-reduce:transition-opacity ${
        shown ? 'opacity-100 motion-safe:translate-y-0' : 'opacity-0 motion-safe:translate-y-3'
      }`}
    >
      {message}
    </div>
  );
}

/** One pill per TEAM member with their open (not done) task count. */
function DriverStrip({ tasks }) {
  return (
    <section aria-label="Who is driving" className="flex flex-wrap gap-3">
      {TEAM.map((name) => {
        const open = tasks.filter((t) => t.assignee === name && t.status !== 'done').length;
        return (
          <span
            key={name}
            className="inline-flex items-center gap-3 rounded-full bg-card py-2 pl-2 pr-5 text-[18px] text-ink"
          >
            <Avatar name={name} />
            <span className="font-semibold">
              {name}
              {isAI(name) && <span className="sr-only"> (AI teammate)</span>}
            </span>
            <span className="tabular-nums text-ink-muted" aria-label={`${open} open tasks`}>
              {open}
            </span>
          </span>
        );
      })}
    </section>
  );
}

/** Legend for the due-state colors (each dot has a text label). */
function DueLegend() {
  const dot = (a, b) => ({ backgroundImage: `radial-gradient(circle at 30% 30%, ${a} 0%, ${b} 100%)` });
  const items = [
    { label: '> 2 days', style: dot('#CFE6DB', '#A8D5C2') },
    { label: '< 24 h', style: dot('#FFE08A', '#FBBF24') },
    { label: 'Overdue', style: dot('#F78FB3', '#FF6B6B') },
    { label: 'Done', className: 'bg-card border border-legend-done' },
  ];
  return (
    <ul aria-label="Due date legend" className="flex flex-wrap items-center gap-5 text-[15px] text-ink-muted">
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-2">
          <span aria-hidden="true" className={`h-4 w-4 rounded-full ${item.className ?? ''}`} style={item.style} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// M8 due-tint
// ---------------------------------------------------------------------------

/**
 * Due state, computed on every render from status + dueDate (no stored field).
 * A dueDate is a date only and counts as due at the end of that day (local time).
 * @returns {'neutral'|'alarm'|'warning'|'calm'|null}
 */
function getDueState(task) {
  if (task.status === 'done') return 'neutral';
  if (!task.dueDate) return null;
  const today = isoDate(0);
  if (task.dueDate < today) return 'alarm';
  if (task.dueDate === today) return 'warning';
  return 'calm';
}

/** Whole days from today to dueDate (negative = past). */
function daysUntil(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / 86400000);
}

/** Hours until the end of the due day (local time), at least 1. */
function hoursUntilEndOfDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const end = new Date(y, m - 1, d, 23, 59, 59, 999);
  return Math.max(1, Math.ceil((end - Date.now()) / 3600000));
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Soft corner glows (hex mirrors the due-*-glow tokens in tailwind.config.js;
 * inline because Tailwind can't build a multi-stop radial gradient from tokens).
 */
const GLOWS = {
  calm: 'radial-gradient(circle at 100% 0%, #CFE6DB 0%, transparent 60%)',
  warning: 'radial-gradient(circle at 100% 0%, #FFD27A 0%, transparent 60%)',
  alarm: 'radial-gradient(circle at 100% 0%, #F78FB3 0%, transparent 60%)',
  attention: 'radial-gradient(circle at 100% 0%, #FF8A65 0%, #F78FB3 30%, transparent 70%)',
  ontrack: 'radial-gradient(circle at 100% 0%, #A8D5C2 0%, transparent 70%)',
};

const badgeBase =
  'inline-flex shrink-0 items-center gap-1 rounded-full py-1 text-[14px] font-semibold leading-5 tabular-nums';

/** Due badge with a text label for every state (never color alone). */
function DueBadge({ task }) {
  const state = getDueState(task);
  if (!state) return null;
  if (state === 'neutral') {
    return <span className={`${badgeBase} text-ink-muted`}>✓ Done</span>;
  }
  if (state === 'alarm') {
    const days = -daysUntil(task.dueDate);
    return (
      <span className={`${badgeBase} bg-due-alarm-tint px-3 text-due-alarm`}>
        Overdue · {plural(days, 'day')}
        <span className="sr-only"> (due {formatShortDate(task.dueDate)})</span>
      </span>
    );
  }
  if (state === 'warning') {
    return (
      <span className={`${badgeBase} bg-due-warning px-3 text-ink`}>
        Due in {hoursUntilEndOfDay(task.dueDate)} h
      </span>
    );
  }
  const days = daysUntil(task.dueDate);
  return (
    <time dateTime={task.dueDate} className={`${badgeBase} bg-due-calm-tint px-3 text-due-calm`}>
      in {plural(days, 'day')}
    </time>
  );
}

// ---------------------------------------------------------------------------
// M9 context
// ---------------------------------------------------------------------------

const CONTEXT_TEMPLATE = `## Background

## Constraints

## Tried so far

## Pick up
`;

const CONTEXT_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];

/** '' and the untouched template both count as "no context". */
function normalizeContext(text) {
  const t = (text ?? '').trim();
  return t === CONTEXT_TEMPLATE.trim() ? '' : t;
}

function hasContext(task) {
  return normalizeContext(task.context) !== '';
}

/** ISO timestamp → "just now" / "5 min ago" / "2 h ago" / "3 d ago" / "Never updated". */
function relativeTime(iso) {
  if (!iso) return 'Never updated';
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return 'Never updated';
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'Last updated just now';
  if (min < 60) return `Last updated ${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Last updated ${h} h ago`;
  return `Last updated ${Math.floor(h / 24)} d ago`;
}

function ContextIndicator() {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-muted">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </svg>
      Context
    </span>
  );
}

// ---------------------------------------------------------------------------
// M10 copy-prompt
// ---------------------------------------------------------------------------

/** ISO timestamp → "Dec 10, 14:32" (local time). */
function formatStamp(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const pad = (n) => String(n).padStart(2, '0');
  return `${date}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Move every Markdown heading down one level (## → ###, ### → ####) so the
 * context nests under "## Prompt context". Code fences are left alone; h6 stays h6.
 */
function demoteHeadings(markdown) {
  let inFence = false;
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      return line.replace(/^(\s{0,3})(#{1,5})(?=\s|$)/, '$1$2#');
    })
    .join('\n');
}

/** Serialize a task into a paste-ready Markdown briefing for any AI chat. */
function taskToPromptMarkdown(task) {
  const typeLabel = (TYPE_STYLES[task.type] ?? TYPE_STYLES.feature).label;
  const stageLabel = STAGES.find((s) => s.id === task.status)?.label ?? task.status;
  const due = formatShortDate(task.dueDate) ?? 'none';
  const description = (task.description ?? '').trim() || 'No description yet.';
  // Only the copied output is demoted; the stored context stays as written.
  const context = normalizeContext(task.context)
    ? demoteHeadings((task.context ?? '').trim())
    : 'No context yet.';
  const tool = task.contextTool || 'no tool set';
  const updated = formatStamp(task.contextUpdatedAt) ?? 'never';

  return [
    `# Continue this vibecoding task: ${(task.title ?? '').trim()}`,
    '',
    `**Type:** ${typeLabel} · **Stage:** ${stageLabel} · **Owner:** ${task.assignee} · **Due:** ${due}`,
    '',
    '## What this task is',
    description,
    '',
    '## Prompt context',
    `_Last used in ${tool} · updated ${updated}_`,
    '',
    context,
    '',
    '## What I need from you',
    'Continue this task from where the context leaves off. If anything is unclear, ask me before writing code.',
    '',
  ].join('\n');
}

function CopyContextButton({ task, onCopy, label, muted = false, size = 'lg' }) {
  const sizes = {
    lg: 'px-4 py-3 text-[15px]',
    sm: 'px-4 py-2 text-[14px]',
  };
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onCopy(task);
      }}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full font-semibold text-on-brand transition-colors duration-state ease-out hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none ${
        sizes[size]
      } ${muted ? 'bg-done-action' : 'bg-brand'}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
      </svg>
      Copy context
    </button>
  );
}

/** Description that always reserves 3 lines and fades out only when it overflows. */
function CardDescription({ text }) {
  const ref = useRef(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);
  const fade = 'linear-gradient(to bottom, black 60%, transparent)';
  return (
    <span
      ref={ref}
      className="mt-1.5 block h-[72px] overflow-hidden text-[16px] leading-6 text-ink-muted"
      style={overflows ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
    >
      {text}
    </span>
  );
}

const DRAG_TYPE = 'application/x-vibetracker-task';

function TaskCard({ task, onOpen, onHandOff, onCopy }) {
  const state = getDueState(task);
  const isDone = state === 'neutral';
  const glow = GLOWS[state];
  const [dragging, setDragging] = useState(false);
  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, task.id);
        e.dataTransfer.setData('text/plain', task.title);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      className={`group relative flex cursor-grab flex-col rounded-card transition-transform duration-state ease-out active:cursor-grabbing motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none ${
        isDone ? 'bg-due-neutral' : 'bg-card'
      } ${dragging ? 'opacity-50' : ''}`}
      style={glow && !isDone ? { backgroundImage: glow } : undefined}
    >
      <button
        type="button"
        onClick={(e) => onOpen(task, e.currentTarget)}
        aria-label={`Edit task: ${task.title}`}
        aria-describedby="card-dnd-hint"
        data-task-id={task.id}
        className="block w-full cursor-grab rounded-card px-5 pb-3 pt-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span className="mb-4 flex h-7 items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <TypeTag type={task.type} muted={isDone} />
            {hasContext(task) && <ContextIndicator />}
          </span>
          <DueBadge task={task} />
        </span>
        <span
          className={`block truncate font-heading text-[22px] font-semibold leading-7 tracking-[-0.01em] ${
            isDone ? 'text-ink-muted' : 'text-ink'
          }`}
        >
          {task.title}
        </span>
        <CardDescription text={task.description ?? ''} />
        <span className="mt-4 flex h-10 min-w-0 items-center gap-3 text-[16px]">
          <Avatar name={task.assignee} muted={isDone} />
          <AssigneeName
            name={task.assignee}
            className={`truncate font-semibold ${isDone ? 'text-ink-muted' : 'text-ink'}`}
          />
        </span>
      </button>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 px-5 pb-6 pt-1">
        <HandOff task={task} onHandOff={onHandOff} />
        <CopyContextButton
          task={task}
          onCopy={onCopy}
          muted={isDone}
          label={`Copy context for ${task.title}`}
        />
      </div>
    </article>
  );
}

function Column({ stage, tasks, onOpenTask, onHandOff, onCopy, onAddTask, onMoveTask }) {
  const [dragOver, setDragOver] = useState(false);
  const isTaskDrag = (e) => [...e.dataTransfer.types].includes(DRAG_TYPE);
  return (
    <section
      aria-labelledby={`col-${stage.id}`}
      onDragOver={(e) => {
        if (!isTaskDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false);
      }}
      onDrop={(e) => {
        if (!isTaskDrag(e)) return;
        e.preventDefault();
        setDragOver(false);
        onMoveTask(e.dataTransfer.getData(DRAG_TYPE), stage.id);
      }}
      className={`flex min-h-[520px] flex-col rounded-tile p-4 transition-colors duration-state ease-out motion-reduce:transition-none ${
        dragOver ? 'bg-column-drop outline-dashed outline-2 -outline-offset-2 outline-ink' : 'bg-column'
      }`}
    >
      <header className="mb-4 flex items-center justify-between px-2 pt-2">
        <h2 id={`col-${stage.id}`} className="flex items-center gap-3 font-heading text-[22px] font-semibold text-ink">
          {stage.label}
          <span
            className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-card px-2 font-sans text-[14px] font-semibold tabular-nums text-ink"
            aria-label={`${tasks.length} tasks`}
          >
            {tasks.length}
          </span>
        </h2>
        <button
          type="button"
          aria-label={`Add task to ${stage.label}`}
          onClick={(e) => onAddTask(stage.id, e.currentTarget)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors duration-state ease-out hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </header>
      {tasks.length === 0 ? (
        <p className="flex flex-1 items-center justify-center px-2 py-8 text-center text-[16px] text-ink-muted">
          No tasks in this stage
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} onOpen={onOpenTask} onHandOff={onHandOff} onCopy={onCopy} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// M5 crud-modal
// ---------------------------------------------------------------------------

const fieldClass =
  'mt-1.5 block w-full rounded-field border-0 bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted transition-shadow duration-state ease-out focus:outline-none focus:ring-2 focus:ring-ink motion-reduce:transition-none';
const labelClass = 'block text-[14px] font-semibold text-ink';
const primaryBtn =
  'inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[16px] font-semibold text-on-brand transition-colors duration-state ease-out hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none';
const secondaryBtn =
  'inline-flex items-center rounded-full bg-surface px-6 py-3 text-[16px] font-semibold text-ink transition-colors duration-state ease-out hover:bg-column focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none';

function emptyDraft(status = 'todo') {
  return {
    title: '',
    description: '',
    type: 'feature',
    status,
    assignee: TEAM[0],
    dueDate: '',
    context: CONTEXT_TEMPLATE,
    contextTool: '',
  };
}

function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now());
}

/**
 * Add / edit / delete modal.
 * `task` is null for "Add task", or the task being edited.
 */
function TaskModal({ task, initialStatus = 'todo', onSave, onDelete, onClose, onCopy }) {
  const isEdit = Boolean(task);
  const [draft, setDraft] = useState(() =>
    task
      ? {
          title: task.title,
          description: task.description ?? '',
          type: task.type,
          status: task.status,
          assignee: task.assignee,
          dueDate: task.dueDate ?? '',
          // Older tasks may not have the M9 fields yet.
          context: normalizeContext(task.context) === '' ? CONTEXT_TEMPLATE : task.context,
          contextTool: task.contextTool ?? '',
        }
      : emptyDraft(initialStatus)
  );
  const [titleError, setTitleError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [shown, setShown] = useState(false);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);

  // Enter transition + focus the first field.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    titleRef.current?.focus();
    return () => cancelAnimationFrame(raf);
  }, []);

  // Esc closes; Tab stays inside the dialog.
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll(
        'button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function update(field) {
    return (e) => {
      const value = e.target.value;
      setDraft((d) => ({ ...d, [field]: value }));
      if (field === 'title' && value.trim()) setTitleError('');
    };
  }

  function handleSubmit(e) {
    e.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setTitleError('Add a title to save this task.');
      titleRef.current?.focus();
      return;
    }
    onSave({
      ...draft,
      title,
      description: draft.description.trim(),
      dueDate: draft.dueDate || null,
      contextTool: draft.contextTool || null,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 motion-safe:transition-opacity motion-safe:duration-enter motion-safe:ease-enter ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className={`relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-tile bg-card p-8 text-ink motion-safe:transition motion-safe:duration-enter motion-safe:ease-enter ${
          shown ? 'opacity-100 motion-safe:translate-y-0' : 'opacity-0 motion-safe:translate-y-2'
        }`}
      >
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <h2 id="task-modal-title" className="font-heading text-[28px] font-semibold tracking-[-0.02em]">
              {confirmingDelete ? 'Delete task' : isEdit ? 'Edit task' : 'Add task'}
            </h2>
            <TypeTag type={draft.type} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink transition-colors duration-state ease-out hover:bg-column focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {confirmingDelete ? (
          <div role="alertdialog" aria-labelledby="delete-confirm-text">
            <p id="delete-confirm-text" className="text-[16px] leading-6 text-ink">
              Delete this task? Its prompt context is deleted too.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className={secondaryBtn} onClick={() => setConfirmingDelete(false)} autoFocus>
                Cancel
              </button>
              <button type="button" className={primaryBtn} onClick={() => onDelete(task.id)}>
                Delete
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="task-title" className={labelClass}>
                Title
              </label>
              <input
                ref={titleRef}
                id="task-title"
                type="text"
                value={draft.title}
                onChange={update('title')}
                aria-required="true"
                aria-invalid={titleError ? 'true' : 'false'}
                aria-describedby={titleError ? 'task-title-error' : undefined}
                className={`${fieldClass} ${titleError ? 'ring-2 ring-due-alarm focus:ring-due-alarm' : ''}`}
              />
              {titleError && (
                <p id="task-title-error" className="mt-1.5 text-[13px] font-semibold text-due-alarm">
                  {titleError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="task-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="task-description"
                rows={3}
                value={draft.description}
                onChange={update('description')}
                className={`${fieldClass} resize-y`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span id="task-type-label" className={labelClass}>
                  Type
                </span>
                <TypeToggle
                  value={draft.type}
                  onChange={(type) => setDraft((d) => ({ ...d, type }))}
                  labelledBy="task-type-label"
                />
              </div>
              <div>
                <label htmlFor="task-status" className={labelClass}>
                  Status
                </label>
                <select id="task-status" value={draft.status} onChange={update('status')} className={fieldClass}>
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="task-assignee" className={labelClass}>
                  Assignee
                </label>
                <select id="task-assignee" value={draft.assignee} onChange={update('assignee')} className={fieldClass}>
                  {TEAM.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="task-due" className={labelClass}>
                  Due date <span className="font-normal text-ink-muted">(optional)</span>
                </label>
                <input
                  id="task-due"
                  type="date"
                  value={draft.dueDate}
                  onChange={update('dueDate')}
                  className={`${fieldClass} tabular-nums`}
                />
                <div className="mt-1.5 min-h-[20px]">
                  <DueBadge task={{ status: draft.status, dueDate: draft.dueDate || null }} />
                </div>
              </div>
            </div>

            <section aria-labelledby="context-heading" className="pt-3">
              <div className="flex items-center justify-between gap-2">
                <h3 id="context-heading" className="font-heading text-[18px] font-semibold text-ink">
                  Prompt context
                </h3>
                {/* Copies the current draft, unsaved edits included. */}
                <CopyContextButton
                  label="Copy context for this task"
                  task={{
                    ...(task ?? {}),
                    ...draft,
                    title: draft.title.trim() || 'Untitled task',
                    dueDate: draft.dueDate || null,
                    contextTool: draft.contextTool || null,
                    contextUpdatedAt: task?.contextUpdatedAt ?? null,
                  }}
                  onCopy={onCopy}
                  size="sm"
                />
              </div>
              <p className="mt-1 text-[14px] text-ink-muted">
                The briefing the next AI teammate (or future you) needs to continue.
              </p>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <label htmlFor="task-context" className={labelClass}>
                  Context
                </label>
                <span className="text-[13px] tabular-nums text-ink-muted">
                  {relativeTime(task?.contextUpdatedAt ?? null)}
                </span>
              </div>
              <textarea
                id="task-context"
                rows={8}
                value={draft.context}
                onChange={update('context')}
                spellCheck={false}
                className="mt-1.5 block min-h-[11rem] w-full resize-y rounded-field border-0 bg-surface px-4 py-3 font-mono text-[13px] leading-5 text-ink transition-shadow duration-state ease-out focus:outline-none focus:ring-2 focus:ring-ink motion-reduce:transition-none"
              />
              <div className="mt-3 w-1/2 pr-1.5">
                <label htmlFor="task-context-tool" className={labelClass}>
                  AI tool
                </label>
                <select
                  id="task-context-tool"
                  value={draft.contextTool}
                  onChange={update('contextTool')}
                  className={fieldClass}
                >
                  <option value="">None</option>
                  {CONTEXT_TOOLS.map((tool) => (
                    <option key={tool} value={tool}>
                      {tool}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <div className="flex items-center justify-between pt-1">
              {isEdit ? (
                <button type="button" className={secondaryBtn} onClick={() => setConfirmingDelete(true)}>
                  Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button type="button" className={secondaryBtn} onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className={primaryBtn}>
                  {isEdit ? 'Save' : 'Add task'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// M11 project-deliverables
// ---------------------------------------------------------------------------

/** The four pinned deliverable slots (locked Anchor model: { id, label, url }). */
const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

/**
 * Normalize user input into a URL.
 * Returns { url } (url may be null to clear) or { error }.
 */
function normalizeUrl(input) {
  const raw = (input ?? '').trim();
  if (!raw) return { url: null };
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    const hostOk = u.hostname === 'localhost' || u.hostname.includes('.');
    if (!hostOk || /\s/.test(raw)) return { error: 'Enter a valid link' };
    return { url: withScheme };
  } catch {
    return { error: 'Enter a valid link' };
  }
}

function AnchorCard({ anchor, onChange }) {
  const [value, setValue] = useState(anchor.url ?? '');
  const [error, setError] = useState('');
  const inputId = `anchor-${anchor.id}`;
  const errorId = `${inputId}-error`;
  const statusId = `${inputId}-status`;
  const linked = Boolean(anchor.url);

  // Keep the field in sync if the stored url changes elsewhere (not while typing).
  const inputRef = useRef(null);
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setValue(anchor.url ?? '');
  }, [anchor.url]);

  function commit() {
    const result = normalizeUrl(value);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError('');
    setValue(result.url ?? '');
    if (result.url !== (anchor.url ?? null)) onChange(anchor.id, result.url);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="font-heading text-[16px] font-semibold text-ink">
          {anchor.label}
        </label>
        <span id={statusId} className="sr-only">
          {linked ? 'Linked' : 'No link yet'}
        </span>
        {linked && (
          <a
            href={anchor.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${anchor.label}`}
            className="rounded-full text-[14px] font-semibold text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Open ↗
          </a>
        )}
      </div>
      <input
        ref={inputRef}
        id={inputId}
        type="url"
        inputMode="url"
        placeholder="Paste link…"
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          setValue(next);
          if (error) setError('');
          // Save valid input right away, so a reload before blur/Enter doesn't lose it.
          // Invalid input is only flagged on blur/Enter.
          const result = normalizeUrl(next);
          if (!result.error && result.url !== (anchor.url ?? null)) onChange(anchor.id, result.url);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          }
        }}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${statusId} ${errorId}` : statusId}
        className={`mt-2 block h-14 w-full truncate rounded-field border-0 bg-surface px-4 text-[16px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ink ${
          error ? 'ring-2 ring-due-alarm' : ''
        }`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-[13px] font-semibold text-due-alarm">
          {error}
        </p>
      )}
    </div>
  );
}

function AnchorBoard({ anchors, onChange }) {
  const linkedCount = anchors.filter((a) => a.url).length;
  return (
    <section aria-label="Project deliverables" className="rounded-tile bg-card p-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-heading text-[22px] font-semibold text-ink">Deliverables</h2>
          <span className="text-[16px] tabular-nums text-ink-muted">
            {linkedCount} / {anchors.length} linked
          </span>
        </div>
        <div aria-hidden="true" className="flex gap-1.5">
          {anchors.map((a) => (
            <span key={a.id} className={`h-1.5 w-8 rounded-full ${a.url ? 'bg-ink' : 'bg-line'}`} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        {anchors.map((anchor) => (
          <AnchorCard key={anchor.id} anchor={anchor} onChange={onChange} />
        ))}
      </div>
    </section>
  );
}

/** Big-number summary tile ("Needs attention" / "On track"). */
function StatTile({ title, count, lines, glow, tone = 'ink' }) {
  const color = tone === 'ok' ? 'text-due-calm' : 'text-ink';
  return (
    <section
      aria-label={title}
      className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-tile bg-card p-8"
      style={{ backgroundImage: glow }}
    >
      <h2 className={`font-heading text-[18px] font-semibold ${color}`}>{title}</h2>
      <div className={`flex items-end gap-4 ${color}`}>
        <span className="font-heading text-[96px] font-bold leading-[0.8] tracking-[-0.04em] tabular-nums">
          {count}
        </span>
        <span className="pb-1 text-[16px] leading-6">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </div>
    </section>
  );
}

export default function App() {
  // SEED_TASKS are only used when localStorage has no 'vibetracker.tasks' yet.
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);

  // M5 crud-modal: null = closed, { task: null } = add, { task } = edit.
  const [editing, setEditing] = useState(null);
  const openerRef = useRef(null);

  // M11 project-deliverables: four pinned deliverable links.
  const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);

  function updateAnchor(id, url) {
    setAnchors((prev) => prev.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  function openModal(task, opener, status = 'todo') {
    openerRef.current = opener ?? null;
    setEditing({ task, status });
  }

  function closeModal() {
    setEditing(null);
    // Return focus to whatever opened the modal (if it still exists).
    // A card that moved to another column is re-rendered, so look it up by id.
    const opener = openerRef.current;
    const taskId = opener?.dataset?.taskId;
    requestAnimationFrame(() => {
      const target =
        opener && document.contains(opener)
          ? opener
          : taskId && document.querySelector(`[data-task-id="${taskId}"]`);
      target?.focus();
    });
  }

  function saveTask(fields) {
    if (editing?.task) {
      const original = editing.task;
      const id = original.id;
      // Only touch contextUpdatedAt when context or contextTool actually changed.
      const contextChanged =
        normalizeContext(fields.context) !== normalizeContext(original.context) ||
        (fields.contextTool ?? null) !== (original.contextTool ?? null);
      const context =
        normalizeContext(fields.context) === '' && !normalizeContext(original.context)
          ? original.context ?? ''
          : fields.context;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ...fields,
                context,
                contextUpdatedAt: contextChanged ? new Date().toISOString() : original.contextUpdatedAt ?? null,
              }
            : t
        )
      );
    } else {
      setTasks((prev) => [
        ...prev,
        {
          id: newId(),
          ...fields,
          createdDate: isoDate(0),
          contextUpdatedAt:
            normalizeContext(fields.context) !== '' || fields.contextTool ? new Date().toISOString() : null,
        },
      ]);
    }
    closeModal();
  }

  // M7 task-owner: hand off + toast.
  const [toast, setToast] = useState(null); // { id, message }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // M10 copy-prompt: copy the Markdown briefing, confirm with the toast.
  async function copyTask(task) {
    try {
      await navigator.clipboard.writeText(taskToPromptMarkdown(task));
      setToast({ id: Date.now(), message: 'Copied to clipboard' });
    } catch {
      setToast({ id: Date.now(), message: "Couldn't copy. Select the text and copy it manually." });
    }
  }

  // Drag and drop: move a task to another stage (same column = no-op).
  function moveTask(id, status) {
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    const label = STAGES.find((s) => s.id === status)?.label ?? status;
    setToast({ id: Date.now(), message: `Moved to ${label}` });
  }

  function handOff(task, name) {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, assignee: name } : t)));
    setToast({ id: Date.now(), message: `Handed off to ${name}` });
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setEditing(null);
    // The card is gone, so fall back to the "Add task" button.
    requestAnimationFrame(() => document.getElementById('add-task-button')?.focus());
  }

  // M12 summary tiles (computed, nothing stored).
  const openTasks = tasks.filter((t) => t.status !== 'done');
  const overdueCount = openTasks.filter((t) => getDueState(t) === 'alarm').length;
  const dueTodayCount = openTasks.filter((t) => getDueState(t) === 'warning').length;
  const onTrackCount = openTasks.filter((t) => t.dueDate && daysUntil(t.dueDate) > 2).length;

  return (
    <div className="min-h-screen bg-surface px-6 pb-16 pt-10 font-sans text-ink md:px-16 md:pt-14">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="font-heading text-[44px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
            Vibe Tracker
          </h1>
          <p className="mt-1 text-[18px] text-ink-muted">Every task remembers the prompt that built it.</p>
        </div>
        <button
          id="add-task-button"
          type="button"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 text-[18px] font-semibold text-on-brand transition-colors duration-state ease-out hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
          onClick={(e) => openModal(null, e.currentTarget)}
        >
          <span aria-hidden="true" className="text-[22px] leading-none">+</span> Add task
        </button>
      </header>

      <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-[1fr_1fr_2fr]">
        <StatTile
          title="Needs attention"
          count={overdueCount + dueTodayCount}
          lines={[`${overdueCount} overdue`, `${dueTodayCount} due today`]}
          glow={GLOWS.attention}
        />
        <StatTile
          title="On track"
          count={onTrackCount}
          lines={['due in more', 'than 2 days']}
          glow={GLOWS.ontrack}
          tone="ok"
        />
        <div className="md:col-span-2 xl:col-span-1">
          <AnchorBoard anchors={anchors} onChange={updateAnchor} />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <DriverStrip tasks={tasks} />
        <DueLegend />
      </div>

      <main className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((t) => t.status === stage.id)}
            onOpenTask={openModal}
            onHandOff={handOff}
            onCopy={copyTask}
            onAddTask={(status, opener) => openModal(null, opener, status)}
            onMoveTask={moveTask}
          />
        ))}
      </main>

      <p id="card-dnd-hint" className="sr-only">
        Drag to another column or open to change status.
      </p>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center"
      >
        {toast && <Toast key={toast.id} message={toast.message} />}
      </div>

      {editing && (
        <TaskModal
          key={editing.task?.id ?? `new-${editing.status}`}
          task={editing.task}
          initialStatus={editing.status}
          onSave={saveTask}
          onDelete={deleteTask}
          onClose={closeModal}
          onCopy={copyTask}
        />
      )}
    </div>
  );
}
