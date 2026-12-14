/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  // `.overline` is our eyebrow component class; block Tailwind's text-decoration utility of the same name.
  blocklist: ['overline'],
  // Follow the in-app theme switch (ThemeService toggles .dark on <html>), not just the OS setting.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg-base': '#FFFFFF',
        'bg-white': '#FFFFFF',
        'bg-subtle': '#F5F5F5',
        'text-primary': '#0A0A0A',
        'text-body': '#3D3D3D',
        'text-secondary': '#3D3D3D',
        'text-muted': '#787878',
        'text-tertiary': '#787878',
        'text-disabled': '#ADADAD',
        'btn-dark': '#0A0A0A',
        'btn-grey': '#FFFFFF',
        'border-base': '#D2D2D2',
        'border-faint': '#F0F0F0',
        particle: '#6B74E8',
        'accent-school': '#16C65A',
        'accent-it': '#D97706',
        'accent-corporate': '#F43F5E',
        'surface-dark': '#0A0A0A',
        // Theme-aware colours backed by the CSS variables in global_styles.css. They follow
        // dark mode and `.band-dark` automatically (no opacity modifiers: they are var() values).
        ink: { DEFAULT: 'var(--ink-primary)', soft: 'var(--ink-secondary)', muted: 'var(--ink-tertiary)' },
        line: { DEFAULT: 'var(--border-subtle)', strong: 'var(--border-default)' },
        surface: { DEFAULT: 'var(--surface-base)', raised: 'var(--surface-raised)', subtle: 'var(--surface-subtle)' },
        success: '#16C65A',
        warning: '#F59E0B',
        error: '#EF4444',
        green: { 50: '#EFFDF5', 100: '#D6F8E6', 300: '#5EE49A', 400: '#2ED672', 500: '#16C65A', 600: '#0E8A3E', 700: '#0A6830', 900: '#052A14' },
        amber: { 50: '#FFFBEB', 100: '#FEF3C7', 300: '#FCD34D', 400: '#FBBF24', 500: '#F59E0B', 600: '#D97706', 700: '#B45309' },
        rose: { 50: '#FFF1F2', 100: '#FFE4E6', 300: '#FDA4AF', 400: '#FB7185', 500: '#F43F5E', 600: '#E11D48', 700: '#BE123C' },
        violet: { 400: '#9099F0', 500: '#6B74E8', 600: '#4F58E0' },
      },
      fontFamily: {
        display: ['Bricolage Grotesque', 'DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['DM Sans', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        display: ['clamp(2.5rem,5.5vw + 0.5rem,4.5rem)', { lineHeight: '0.98', letterSpacing: '-0.035em', fontWeight: '800' }],
        h1: ['clamp(1.875rem,3.5vw + 0.5rem,3rem)', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '700' }],
        h2: ['clamp(1.5rem,2.5vw + 0.25rem,2rem)', { lineHeight: '1.18', letterSpacing: '-0.018em', fontWeight: '700' }],
        h3: ['clamp(1.125rem,1.5vw + 0.25rem,1.5rem)', { lineHeight: '1.28', letterSpacing: '-0.01em', fontWeight: '600' }],
      },
      borderRadius: {
        pill: '100px',
        card: '22px',
      },
      boxShadow: {
        'card-hover': '0 20px 52px rgba(0,0,0,0.09), 0 4px 12px rgba(245,158,11,0.05)',
        whatsapp: '0 4px 16px rgba(0,0,0,0.12)',
        nav: '0 1px 0 rgba(0,0,0,0.04)',
        'card-soft': '0 1px 2px rgba(0,0,0,0.03)',
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      letterSpacing: {
        tightest: '-0.045em',
        tighter: '-0.035em',
        'tight-xl': '-0.025em',
        'tight-lg': '-0.018em',
        overline: '0.14em',
      },
    },
  },
  plugins: [],
};
