/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7fa',
          100: '#e4e8f0',
          200: '#c8d1e2',
          300: '#9fb1cf',
          400: '#708bb7',
          500: '#4f6c9d',
          600: '#3d537f',
          700: '#324467',
          800: '#2c3954',
          900: '#293248',
          950: '#1a1f2e',
        },
      },
    },
  },
  plugins: [],
}
