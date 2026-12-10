import { useState, useEffect } from 'react';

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
export const TEAM = ['Cia', 'Claude Code', 'Codex'];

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

function TaskCard({ task }) {
  return (
    <article className="rounded border border-line bg-card p-3 transition-colors duration-state ease-out hover:border-ink-muted/40">
      <div className="mb-1.5">
        <span className="rounded-sm bg-column px-1.5 py-0.5 text-[10px] font-bold uppercase leading-[14px] tracking-[0.5px] text-ink-muted">
          {task.type}
        </span>
      </div>
      <h3 className="font-heading text-[15px] font-semibold leading-5 tracking-[-0.1px] text-ink">
        {task.title}
      </h3>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-[13px] leading-[19px] text-ink-muted">
          {task.description}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-feature-tint text-[10px] font-bold text-accent"
          >
            {initials(task.assignee)}
          </span>
          <span className="font-semibold">{task.assignee}</span>
        </span>
        {task.dueDate && (
          <time dateTime={task.dueDate} className="tabular-nums">
            {formatShortDate(task.dueDate)}
          </time>
        )}
      </div>
    </article>
  );
}

function Column({ stage, tasks }) {
  return (
    <section
      aria-labelledby={`col-${stage.id}`}
      className="flex min-h-[16rem] flex-col rounded-md border border-line bg-column p-3"
    >
      <header className="mb-3 px-1">
        <h2 id={`col-${stage.id}`} className="font-heading text-[15px] font-semibold text-ink">
          {stage.label}{' '}
          <span className="font-sans text-xs font-semibold tabular-nums text-ink-muted">
            · {tasks.length}
          </span>
        </h2>
      </header>
      {tasks.length === 0 ? (
        <p className="flex flex-1 items-center justify-center px-2 py-8 text-center text-[13px] text-ink-muted">
          No tasks in this stage
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function App() {
  // SEED_TASKS are only used when localStorage has no 'vibetracker.tasks' yet.
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);

  // TODO M5 crud-modal:
  //   const [editing, setEditing] = useState(null);
  //
  // TODO M11 project-deliverables:
  //   const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', [...]);

  return (
    <div className="min-h-screen bg-surface p-6 font-sans text-ink">
      <header className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-[-0.4px] text-ink">
            Vibe Tracker
          </h1>
          <p className="text-[13px] text-ink-muted">
            Every task remembers the prompt that built it.
          </p>
        </div>
        {/* TODO M5 crud-modal: "Add task" black pill button goes here. */}
      </header>

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

      <main className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((t) => t.status === stage.id)}
          />
        ))}
      </main>
    </div>
  );
}
