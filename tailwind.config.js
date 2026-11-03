/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '"Hind Siliguri"', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        lexend: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        bangla: ['"Plus Jakarta Sans"', 'Inter', '"Hind Siliguri"', 'sans-serif'],
      },
      colors: {
        bubt: {
          navy: "#002B49",
          navyDark: "#001A2C",
          blue: "#0A4D80",
          lightBlue: "#EBF3FA",
          accent: "#2563EB",
          gold: "#D97706",
          goldLight: "#FEF3C7",
        },
      },
    },
  },
  plugins: [],
};
