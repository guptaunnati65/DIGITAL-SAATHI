/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce7ff',
          200: '#c0d5ff',
          300: '#95b9ff',
          400: '#6392ff',
          500: '#3b6af6',
          600: '#254ceb',
          700: '#1d39d8',
          800: '#1e30af',
          900: '#1e2d8a',
          950: '#171e54',
        },
        saathi: {
          teal: '#0d9488',
          amber: '#f59e0b',
          slate: '#0f172a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 8px 24px -4px rgba(15, 23, 42, 0.06)',
        elevated: '0 12px 32px -8px rgba(37, 76, 235, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
