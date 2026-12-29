import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    colors: { ink: '#0A0A0A', studio: '#F7F7F8', mist: '#F1F2F4', hairline: '#E4E4E7' },
    boxShadow: { studio: '0 20px 50px rgba(0,0,0,0.06)' },
  } }, plugins: [],
} satisfies Config;
