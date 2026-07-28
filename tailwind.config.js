/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./views/**/*.ejs",
    "./public/js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        'animaster-dark': '#0B0C10',
        'animaster-gray': '#1F2833',
        'animaster-cyan': '#66FCF1',
        'animaster-teal': '#45A29E',
        'animaster-purple': '#9D4EDD',
        'animaster-neon': '#E0AAFF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
