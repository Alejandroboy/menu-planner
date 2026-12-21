import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f4efe6',
        cream: '#fffaf3',
        ink: '#241c16',
        muted: '#6f6459',
        line: '#e4d9c8',
        forest: {
          50: '#eef5ef',
          100: '#d7e6da',
          500: '#3d7a4c',
          600: '#2f5d3a',
          700: '#23472c',
        },
        clay: {
          50: '#f8efe8',
          500: '#c45c26',
          600: '#a64b1c',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 10px 30px -18px rgba(36, 28, 22, 0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config;
