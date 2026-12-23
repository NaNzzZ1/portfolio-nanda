/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: { accent: 'var(--accent)' },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Unbounded', 'Geist', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
