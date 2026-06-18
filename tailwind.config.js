/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Sora Table brand palette
        cream: {
          50: '#FAFAF7',
          100: '#F5F0E8',
          200: '#EDE4D3',
          300: '#DDD0B8',
        },
        charcoal: {
          DEFAULT: '#1C1C1E',
          600: '#3A3A3C',
          500: '#5C5C60',
          400: '#8A8A8E',
          300: '#AEAEB2',
        },
        jade: {
          DEFAULT: '#4A7C59',
          light: '#6B9E7A',
          dark: '#355A40',
          50: '#EFF5F1',
          100: '#C8DDD0',
        },
        terra: {
          DEFAULT: '#C4623A',
          light: '#D9845E',
          dark: '#A04D2C',
          50: '#FDF0EB',
          100: '#F2C9B8',
        },
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'card': '0 2px 20px rgba(28, 28, 30, 0.06)',
        'card-hover': '0 8px 40px rgba(28, 28, 30, 0.12)',
        'nav': '0 1px 0 rgba(28, 28, 30, 0.06)',
        'float': '0 4px 24px rgba(28, 28, 30, 0.15)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-in-left': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease forwards',
        'slide-in-right': 'slide-in-right 0.3s ease forwards',
        'slide-in-left': 'slide-in-left 0.3s ease forwards',
        'scale-in': 'scale-in 0.2s ease forwards',
      },
    },
  },
  plugins: [],
};
