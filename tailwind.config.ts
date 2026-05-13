import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        foreground: 'var(--foreground)',
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        brand: '#5925dc',
        glow: 'rgba(89,37,220,0.3)',
        surface: {
          DEFAULT: '#131313',
          lowest: '#0E0E0E',
          high: '#2A2A2A',
          bright: '#3A3939',
          dim: '#131313',
          tint: '#D0BCFF',
          variant: '#353534',
        },
        'surface-container': {
          DEFAULT: '#201F1F',
          low: '#1C1B1B',
          lowest: '#0E0E0E',
          high: '#2A2A2A',
          highest: '#353534',
        },
        background: '#131313',
        'on-background': '#E5E2E1',
        'on-surface': '#E5E2E1',
        'on-surface-variant': '#CBC3D7',
        primary: { DEFAULT: '#D0BCFF', container: '#A078FF', foreground: 'var(--primary-foreground)' },
        'on-primary': '#3C0091',
        'on-primary-container': '#340080',
        'inverse-primary': '#6D3BD7',
        secondary: { DEFAULT: '#B4C5FF', container: '#0053DB', foreground: 'var(--secondary-foreground)' },
        'on-secondary': '#002A78',
        'on-secondary-container': '#CDD7FF',
        cobalt: '#1D4ED8',
        tertiary: { DEFAULT: '#C8C6C5', container: '#929090' },
        'on-tertiary': '#313030',
        'on-tertiary-container': '#2A2A2A',
        error: { DEFAULT: '#FFB4AB', container: '#93000A' },
        'on-error': '#690005',
        'on-error-container': '#FFDAD6',
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        outline: { DEFAULT: '#958EA0', variant: '#494454' },
        ghost: 'rgba(73, 68, 84, 0.2)',
        'inverse-surface': '#E5E2E1',
        'inverse-on-surface': '#313030',
      },
      fontFamily: {
        display: ['var(--font-mona-sans)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        headline: ['Inter', 'sans-serif'],
        label: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
