import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      maxWidth: {
        '7xl': 'var(--site-container-max)',
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'Arial', 'sans-serif'],
        serif: ['var(--font-poppins)', 'Arial', 'sans-serif'],
        display: ['var(--font-encode-sans)', 'var(--font-poppins)', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
