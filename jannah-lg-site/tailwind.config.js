/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#EA1917',
        lg: { bright: '#FF4B55', deep: '#C8100F', crimson: '#A50034', ink: '#111111', grey: '#F5F5F6', line: '#DEDEE2', muted: '#646464', pink: '#FDEDED', save: '#0B7A5A', 'save-soft': '#E3F4EC' },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', '"Noto Sans SC"', '"Noto Sans Tamil"', 'Arial', 'sans-serif'],
      },
      maxWidth: { page: '1440px' },
      backgroundImage: { grad: 'linear-gradient(97deg,#C8100F,#EA1917 40%,#A50034 96%)' },
      
    },
  },
  plugins: [],
};
