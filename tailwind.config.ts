import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-top': '#0a0f2c',
        'bg-bottom': '#0a2342',
        'accent': '#7dd3fc',
        'accent-2': '#f0abfc',
        'text': '#f8fafc',
        'muted': 'rgba(248, 250, 252, 0.72)',
        'panel': 'rgba(13, 25, 54, 0.6)',
        'glass': 'rgba(255, 255, 255, 0.06)',
        'ring': 'rgba(125, 211, 252, 0.35)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'cosmic': 'radial-gradient(1200px 600px at 10% 0%, #0b2a4d 0%, transparent 50%), radial-gradient(1000px 500px at 90% 10%, #2b1055 0%, transparent 45%), linear-gradient(to bottom, #0a0f2c, #0a2342)',
      },
      fontFamily: {
        'montserrat': ['Montserrat', 'sans-serif'],
      },
      boxShadow: {
        'cosmic': '0 10px 30px rgba(0,0,0,0.35)',
        'cosmic-lg': '0 20px 50px rgba(0,0,0,0.45)',
      },
      borderRadius: {
        'cosmic': '16px',
        'cosmic-sm': '10px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'twinkle': 'twinkle 4s linear infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.8s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '0.3' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config
