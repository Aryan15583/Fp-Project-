/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', card: 'var(--card)', ink: 'var(--ink)', mute: 'var(--mute)', line: 'var(--line)',
        tl: 'var(--tl)', mint: 'var(--mint)', co: 'var(--co)', co2: 'var(--co2)', am: 'var(--am)', am2: 'var(--am2)', gr: 'var(--gr)', gr2: 'var(--gr2)'
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], head: ['Poppins', 'Inter', 'sans-serif'] },
      borderRadius: { card: '16px' }
    }
  },
  plugins: []
};
