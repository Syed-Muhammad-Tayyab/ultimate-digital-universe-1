/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', lg: '2rem' }, screens: { '2xl': '1320px' } },
    extend: {
      colors: {
        bg: v('c-bg'), surface: v('c-surface'), elev: v('c-elev'), line: v('c-line'),
        fg: v('c-fg'), muted: v('c-muted'), subtle: v('c-subtle'),
        accent: v('c-accent'), accent2: v('c-accent2'), accent3: v('c-accent3'), 'on-accent': v('c-on-accent'),
        ok: v('c-ok'), warn: v('c-warn'), danger: v('c-danger'),
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: { enter: 'cubic-bezier(0.2, 0, 0, 1)' },
      boxShadow: {
        ambient: '0 2px 12px rgb(26 27 35 / .05)',
        lift: '0 12px 32px -12px rgb(26 27 35 / .16)',
        glow: '0 0 0 1px rgb(var(--c-accent) / .35), 0 10px 40px -10px rgb(var(--c-accent) / .55)',
      },
      keyframes: {
        'float-slow': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        'float-slow': 'float-slow 7s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        marquee: 'marquee 45s linear infinite',
      },
    },
  },
  plugins: [],
};
