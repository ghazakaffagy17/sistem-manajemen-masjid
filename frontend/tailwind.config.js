/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        imaruna: {
          dark: '#0B5137',
          primary: '#0F6B48',
          secondary: '#168354',
          light: '#E8F4ED',
          amber: '#D97706',
          bg: '#F7F9FC',
          text: '#172033',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

