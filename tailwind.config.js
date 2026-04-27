/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0d0d14',
          800: '#13131f',
          700: '#1a1a2e',
          600: '#22223a',
          500: '#2d2d4a',
        },
        accent: {
          DEFAULT: '#e94560',
          hover: '#d63651',
          light: '#ff6b85',
        },
        muscle: {
          chest: '#e94560',
          back: '#4a90d9',
          shoulders: '#f5a623',
          arms: '#7ed321',
          legs: '#9b59b6',
          core: '#e67e22',
          glutes: '#1abc9c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
