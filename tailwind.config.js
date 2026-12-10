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
        feature: '#5B21B6',
        'feature-tint': '#EDE9FE',
        bug: '#1A1C1C', // ink tag text on yellow (11.6:1)
        'bug-tint': '#E5D900', // solid citron yellow, yellow only means "bug"

        // Due-date states (M8 due-tint)
        // calm = due in 24 h or more, warning = < 24 h, alarm = past due, neutral = done
        'due-calm': '#15803D',
        'due-calm-tint': '#DCFCE7',
        'due-warning': '#EA580C', // only as a dot or border next to an ink text label
        'due-warning-tint': '#FFEDD5',
        'due-alarm': '#701A75',
        'due-alarm-tint': '#FAE8FF',
        'due-neutral': '#EEEEED',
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
