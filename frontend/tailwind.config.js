/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#3B82F6', // Blue-500
      },
      fontFamily: {
        'sans': ['Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'product': '0 2px 4px 0 rgba(0,0,0,.08)',
      }
    },
  },
  plugins: [],
}
