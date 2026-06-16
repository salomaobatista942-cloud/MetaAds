import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          950: '#0A0908', // fundo principal, quase preto com calor
          900: '#13110E',
          800: '#1C1916',
          700: '#272320',
          600: '#39342F',
        },
        gold: {
          200: '#F0DDB0',
          300: '#E5C687',
          400: '#D4AF63', // acento primário
          500: '#BC9A4F', // hover/borda
          600: '#8C7239',
        },
        copper: {
          400: '#C2784E',
          500: '#A6603A',
        },
        ember: {
          400: '#D96B4F', // alertas/queda
        },
        sage: {
          400: '#7FA888', // positivo/alta
        },
        ink: {
          100: '#E9E5DC', // texto principal sobre fundo escuro
          300: '#A8A29A', // texto secundário
          500: '#6F6A62',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(212,175,99,0.08) inset, 0 8px 24px -8px rgba(0,0,0,0.6)',
        glow: '0 0 0 1px rgba(212,175,99,0.25), 0 0 32px -4px rgba(212,175,99,0.18)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
