/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        fadeUp:    { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        dotBounce: { '0%,80%,100%': { transform: 'translateY(0)', opacity: 0.4 }, '40%': { transform: 'translateY(-5px)', opacity: 1 } },
      },
      animation: {
        fadeUp:    'fadeUp 0.22s ease forwards',
        dotBounce: 'dotBounce 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
