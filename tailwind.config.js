/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          lowest: '#000000',
          DEFAULT: '#09090b', // Base Layer
          high: '#18181b', // Raised Layer (Cards)
          highest: '#27272a', // Peak Layer (Hover)
        },
        primary: {
          DEFAULT: '#FF3366', // Neon Pink Accent
          hover: '#E62E5C',
          glow: 'rgba(255, 51, 102, 0.4)',
        },
        outline: {
          DEFAULT: '#3f3f46',
          hover: '#52525b',
        },
        text: {
          primary: '#ffffff',
          secondary: '#a1a1aa', // zinc-400
          muted: '#71717a', // zinc-500
        }
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px 0 rgba(255, 51, 102, 0.3)',
        'glow-subtle': '0 0 10px 0 rgba(255, 51, 102, 0.15)',
        'bento': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        'bento': '6px', // Sharp, technical bento-box corners
      },
      backgroundImage: {
        'pixel-pattern': 'radial-gradient(circle, #3f3f46 1px, transparent 1px)',
      }
    },
  },
  plugins: [],
};
