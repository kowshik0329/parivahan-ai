/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Original Indian-inspired modern tech palette (Saffron, White, Green, Navy Blue)
        saffron: {
          50: '#fffcf5',
          100: '#fff5df',
          500: '#FF9933',
          600: '#e67e17',
          700: '#cc6600',
        },
        ashoka: {
          50: '#f0f4f8',
          900: '#000080', // Navy blue
          950: '#03002e',
        },
        tricolor: {
          green: '#128807',
          saffron: '#FF9933',
          navy: '#000080',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
