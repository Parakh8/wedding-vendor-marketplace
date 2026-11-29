/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: {
          50: '#fff5f6',
          100: '#ffe8eb',
          200: '#ffd6dc',
          300: '#ffb5c1',
          400: '#fd859c',
          500: '#f4587a',
          600: '#e1355e',
          700: '#be244a',
          800: '#9e2142',
          900: '#85203d',
        },
        gold: {
          50: '#fdfbf7',
          100: '#f8f2e6',
          200: '#f0e2c8',
          300: '#e5cca3',
          400: '#d7af73',
          500: '#c59448',
          600: '#ab7939',
          700: '#895c2f',
          800: '#714b2b',
          900: '#5e3e26',
        },
        ivory: {
          50: '#fffdf9',
          100: '#fdfaf2',
          200: '#faf3e3',
          300: '#f4e9cb',
          400: '#eddbaa',
          500: '#e2c686',
        }
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      }
    },
  },
  plugins: [],
}
