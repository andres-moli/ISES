/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          50: '#0f2a1f',
          100: '#1e3a2c',
          200: '#2f4f3e',
          300: '#3f5f4b',
          400: '#355443',
          500: '#4b6a58',
          600: '#b9d1c0',
          700: '#d5e7da',
          800: '#e8f3ec',
          900: '#f3faf5',
          950: '#ffffff',
        },
        acid: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        ember: {
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
        },
        sapphire: {
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
        },
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgba(22,101,52,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(22,101,52,.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-sm': '24px 24px',
        'grid-md': '48px 48px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        glow: '0 14px 32px rgba(20, 83, 45, 0.12)',
        'glow-lg': '0 20px 48px rgba(20, 83, 45, 0.16)',
        'inner-glow': 'inset 0 1px 0 rgba(255, 255, 255, 0.7)',
      },
    },
  },
  plugins: [],
};
