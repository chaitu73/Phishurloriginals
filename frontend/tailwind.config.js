/** @type {import('tailwindcss').Config} */
const palette = {
  50: '#E4EBD2',
  100: '#E4EBD2',
  200: '#E4EBD2',
  300: '#171C1C',
  400: '#171C1C',
  500: '#171C1C',
  600: '#171C1C',
  700: '#171C1C',
  800: '#171C1C',
  900: '#171C1C',
  950: '#171C1C',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          midnight: '#171C1C',
          slate: '#171C1C',
          teal: '#E4EBD2',
          violet: '#E4EBD2',
          coral: '#E4EBD2',
          white: '#E4EBD2',
          muted: '#E4EBD2',
        },
        black: '#171C1C',
        white: '#E4EBD2',
        dark: {
          950: '#E4EBD2',
          900: '#E4EBD2',
          800: '#E4EBD2',
          700: '#171C1C',
          600: '#171C1C',
        },
        slate: {
          50: '#E4EBD2',
          100: '#171C1C',
          200: '#171C1C',
          300: '#171C1C',
          400: '#171C1C',
          500: '#171C1C',
          600: '#171C1C',
          700: '#E4EBD2',
          800: '#E4EBD2',
          900: '#171C1C',
        },
        indigo: {
          ...palette,
        },
        blue: { ...palette },
        cyan: { ...palette },
        purple: { ...palette },
        emerald: { ...palette },
        teal: { ...palette },
        amber: { ...palette },
        orange: { ...palette },
        red: { ...palette },
        rose: { ...palette },
        green: { ...palette },
        yellow: { ...palette },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
