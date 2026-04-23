/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ichigo-black': '#0a0a0a',
        'ichigo-dark': '#111111',
        'ichigo-gray': '#1a1a1a',
        'ichigo-light': '#222222',
        'ichigo-accent': '#ff0040',
        'ichigo-gold': '#c9a962',
        'ichigo-silver': '#a0a0a0',
        'ichigo-white': '#f5f5f5',
      },
      fontFamily: {
        'display': ['Orbitron', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
        'accent': ['Bebas Neue', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'none': '0',
      },
      boxShadow: {
        'glow': '0 0 30px rgba(255, 0, 64, 0.3)',
        'glow-gold': '0 0 30px rgba(201, 169, 98, 0.3)',
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'marquee-reverse': 'marquee-reverse 25s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 0, 64, 0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 0, 64, 0.8)' },
        },
      },
    },
  },
  plugins: [],
  corePlugins: {
    borderRadius: false,
  },
}
