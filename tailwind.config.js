/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-blue': '#1e40af', // Warna tema koperasi
        'brand-light': '#eff6ff',
      }
    },
  },
  plugins: [],
}