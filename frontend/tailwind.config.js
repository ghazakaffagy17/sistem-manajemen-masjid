/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        imaruna: {
          dark: '#063827',
          primary: '#0B5137',
          secondary: '#073B28',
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

