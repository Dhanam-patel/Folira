/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          lowest: '#050506',
          DEFAULT: '#0A0A0B', // Conduit Obsidian Base
          high: '#141416', // Raised Card Surface
          highest: '#1E1E22', // Hover / Peak Surface
        },
        primary: {
          DEFAULT: '#FF5522', // Conduit Vermilion Orange
          hover: '#E84616',
          glow: 'rgba(255, 85, 34, 0.35)',
        },
        outline: {
          DEFAULT: '#242429',
          hover: '#36363D',
        },
        text: {
          primary: '#F5F4F0',
          secondary: '#A1A1AA',
          muted: '#71717A',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Funnel Display"', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'glow-primary': '0 0 24px 0 rgba(255, 85, 34, 0.28)',
        'glow-subtle': '0 0 12px 0 rgba(255, 85, 34, 0.14)',
        'bento': '0 4px 20px -2px rgba(0, 0, 0, 0.6)',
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
