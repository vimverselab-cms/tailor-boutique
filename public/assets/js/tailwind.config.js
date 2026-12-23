/* Tailwind CDN tokens. Colours map to the CSS variables in assets/css/style.css (light in :root, dark in html.dark). */
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', 'surface-2': 'var(--surface-2)', 'surface-3': 'var(--surface-3)',
        ink: 'var(--text)', soft: 'var(--text-soft)', muted: 'var(--muted)', line: 'var(--border)',
        primary: 'var(--primary)', 'primary-ink': 'var(--primary-ink)', indigo: 'var(--indigo)', rose: 'var(--rose)', olive: 'var(--olive)', danger: 'var(--danger)'
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', 'Inter', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      borderRadius: { card: '20px' },
      boxShadow: { soft: 'var(--shadow-md)', lift: 'var(--shadow-lg)' }
    }
  }
};
