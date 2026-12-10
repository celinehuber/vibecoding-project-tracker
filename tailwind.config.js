/** @type {import('tailwindcss').Config} */
// Design tokens from DESIGN.md — warm canvas, soft corner glows, no hairlines (M12 redesign).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand & surfaces
        brand: '#1A1C1C', // black pills (Add task, Copy context, toast)
        'on-brand': '#FFFFFF',
        'brand-hover': '#3A3C3C', // hover fill for black pills (no opacity on text)
        'legend-done': '#D6D5D0',
        accent: '#5B21B6',
        surface: '#F4F3EF', // warm page canvas + borderless input fill
        column: '#E9E8E3', // Kanban column tracks
        'column-drop': '#DEDDD7', // column while a card is dragged over it
        card: '#FFFFFF', // cards, tiles, modal
        line: '#E5E4DF', // feature-tag ring, empty progress segment (no card hairlines)
        ink: '#1A1C1C',
        'ink-muted': '#3D3C40', // ≥ 4.5:1 even on the strongest part of the overdue glow

        // Task type (M6 tag-style) — colorless, differ by inversion
        feature: '#1A1C1C', // ink text on white + line ring
        'feature-tint': '#FFFFFF',
        bug: '#FFFFFF', // white text on ink = inverted
        'bug-tint': '#1A1C1C',

        // Avatars
        'avatar-ai': '#D9D400', // lime, AI teammates
        'avatar-ai-text': '#1A1C1C',
        'done-action': '#5F5E5A', // Copy pill + avatar on done cards

        // Due-date states (M8 due-tint)
        // calm = due later than today, warning = due today (< 24 h), alarm = past due, neutral = done
        'due-calm': '#0F5132', // calm badge text, "On track" tile
        'due-calm-tint': '#D9EDE3', // calm badge bg
        'due-calm-glow': '#CFE6DB', // calm corner glow
        'due-warning': '#FBBF24', // warning badge bg (ink text)
        'due-warning-glow': '#FFD27A',
        'due-warning-glow-2': '#FFE9A8',
        'due-alarm': '#9F1239', // overdue badge text, inline errors
        'due-alarm-tint': '#FBCFE0', // overdue badge bg
        'due-alarm-glow': '#FF6B6B',
        'due-alarm-glow-2': '#F78FB3',
        'due-neutral': '#F7F7F5', // done card bg

        // Summary tiles
        'attention-glow': '#FF8A65',
        'ontrack-glow': '#A8D5C2',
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
        input: '12px',
        field: '12px', // inputs, selects, textareas
        card: '20px',
        tile: '24px', // tiles, columns, modal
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
