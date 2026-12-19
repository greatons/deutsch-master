import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#ecfdf3', 100: '#d1fadf', 200: '#a6f4c5', 300: '#6ce9a6', 400: '#32d583',
          500: '#12b76a', 600: '#039855', 700: '#027a48', 800: '#05603a', 900: '#054f31',
        },
        der: { DEFAULT: '#2563eb', soft: '#dbeafe', dark: '#93c5fd' },
        die: { DEFAULT: '#dc2626', soft: '#fee2e2', dark: '#fca5a5' },
        das: { DEFAULT: '#16a34a', soft: '#dcfce7', dark: '#86efac' },
        plural: { DEFAULT: '#ea580c', soft: '#ffedd5', dark: '#fdba74' },
        surface: { DEFAULT: 'rgb(var(--surface) / <alpha-value>)', muted: 'rgb(var(--surface-muted) / <alpha-value>)' },
        ink: { DEFAULT: 'rgb(var(--ink) / <alpha-value>)', muted: 'rgb(var(--ink-muted) / <alpha-value>)' },
        line: 'rgb(var(--line) / <alpha-value>)',
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
      },
      borderRadius: { xl: '0.9rem', '2xl': '1.25rem', '3xl': '1.75rem' },
      boxShadow: {
        card: '0 1px 2px rgb(16 24 40 / 0.04), 0 4px 16px -4px rgb(16 24 40 / 0.06)',
        lift: '0 8px 30px -8px rgb(16 24 40 / 0.18)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        pop: { '0%': { transform: 'scale(.96)' }, '60%': { transform: 'scale(1.02)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: { pop: 'pop .25s ease-out' },
    },
  },
  plugins: [],
};
export default config;
