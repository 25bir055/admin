import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        plum: '#54283B',
        gold: '#D4AF37',
        ivory: '#FAF8F5',
        charcoal: '#252525',
      },
    },
  },
  plugins: [],
};

export default config;
