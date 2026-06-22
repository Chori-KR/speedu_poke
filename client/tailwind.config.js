/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        poke: { red: '#E3350D', yellow: '#FFD700', blue: '#3B4CCA', dark: '#1a1a2e' },
      },
    },
  },
  plugins: [],
}

