/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        rialo: {
          DEFAULT: "#FF5C1D",
          dark: "#b23a10"
        }
      }
    }
  },
  plugins: []
};
