/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#3B82F6',
        'primary-green': '#10B981',
        'primary-red': '#EF4444',
        'primary-yellow': '#F59E0B',
        'primary-purple': '#8B5CF6',
        'neutral-dark': '#1F2937',
        'neutral-light': '#F3F4F6',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
