import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#e0e8f0',
          200: '#c2d0e0',
          300: '#9fb8d0',
          400: '#7a9fc0',
          500: '#5a86b0',
          600: '#4a6f95',
          700: '#3e5a7a',
          800: '#354a65',
          900: '#2d3d55',
          950: '#1a2332',
        },
      },
    },
  },
  plugins: [],
};

export default config;
