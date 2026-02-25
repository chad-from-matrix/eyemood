/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // All palette colors use CSS RGB variables — enables instant theme switching
        // Usage: bg-black, bg-black/70, text-off-white, etc. all work with opacity modifiers
        black: 'rgb(var(--tw-black) / <alpha-value>)',
        surface: 'rgb(var(--tw-surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--tw-surface-2) / <alpha-value>)',
        'off-white': 'rgb(var(--tw-off-white) / <alpha-value>)',
        muted: 'rgb(var(--tw-muted) / <alpha-value>)',
        accent: 'rgb(var(--tw-accent) / <alpha-value>)',
        'accent-dark': 'rgb(var(--tw-accent-dark) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
      fontSize: {
        'display': ['clamp(3rem, 8vw, 9rem)', { lineHeight: '0.95', letterSpacing: '-0.03em' }],
        'display-sm': ['clamp(2rem, 5vw, 5rem)', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'heading': ['clamp(1.5rem, 3vw, 3rem)', { lineHeight: '1.1' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      transitionDuration: {
        '400': '400ms',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease forwards',
        'slide-up': 'slideUp 0.7s ease forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
