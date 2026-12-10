/** @type {import('tailwindcss').Config} */
// Design tokens from DESIGN.md (Cadence — Kanban Operations Design System).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand & surfaces
        brand: '#000000',
        'on-brand': '#FFFFFF',
        accent: '#5B21B6',
        surface: '#F9F9F8',
        column: '#F4F4F3',
        card: '#FFFFFF',
        line: '#E2E2E2',
        ink: '#1A1C1C',
        'ink-muted': '#47464B',

        // Task type (M6 tag-style)
        // Colorless: feature and bug differ by inversion, not by color.
        feature: '#1A1C1C', // ink text, 14.7:1 on feature-tint
        'feature-tint': '#EEEEED', // light gray
        bug: '#FFFFFF', // white text, 17:1 on bug-tint
        'bug-tint': '#1A1C1C', // ink = inverted

        // AI teammate avatar (kept from the earlier violet look)
        'avatar-ai': '#EDE9FE',
        'avatar-ai-text': '#5B21B6',

        // Due-date states (M8 due-tint)
        // calm = due in 24 h or more, warning = < 24 h, alarm = past due, neutral = done
        // Due state is the only color on the board: a very soft card tint + border + badge.
        'due-calm': '#15803D', // "Linked" dot on deliverable anchors (always next to a text label)
        'due-calm-tint': '#FFFFFF',
        'due-warning': '#EA580C', // only as a dot next to a text label
        'due-warning-tint': '#FFF7ED',
        'due-warning-border': '#FDBA74',
        'due-alarm': '#B91C1C', // red; white text on it 6.5:1
        'due-alarm-tint': '#FEF2F2',
        'due-alarm-border': '#FCA5A5',
        'due-neutral': '#F4F4F3',
      },
      fontFamily: {
        heading: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Mulish', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Source Code Pro"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        full: '9999px',
      },
      transitionDuration: {
        state: '120ms',
        enter: '200ms',
      },
      transitionTimingFunction: {
        enter: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
};
