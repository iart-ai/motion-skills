/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#A50034',
        lg: { bright: '#E4003A', deep: '#7A0027', ink: '#101114', grey: '#F3F3F5', line: '#E2E2E7', muted: '#5F6270', save: '#0B7A5A', 'save-soft': '#E3F4EC' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans SC"', '"Noto Sans Tamil"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      maxWidth: { page: '1240px' },
      keyframes: { marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } } },
    },
  },
  plugins: [],
};
