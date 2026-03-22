/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Outfit"', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#04070f',
          900: '#080e1c',
          800: '#0d1628',
          700: '#111e35',
          600: '#172444',
        },
        slate: {
          750: '#253347',
          border: '#1c2e45',
        },
        sky: {
          glow: '#38bdf8',
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'pulse-ring': 'pulseRing 2s ease infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(10px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.4 },
        },
      },
    },
  },
  plugins: [],
}
