import { useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const isDark = theme === 'dark';

  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Sin almacenamiento disponible, el modo dura hasta recargar.
    }
    setTheme(next);
  };

  return (
    <button type="button" onClick={toggle} aria-label={isDark ? 'Usar modo claro' : 'Usar modo oscuro'} className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-on-accent transition-all active:scale-95 shadow-sm">
      <span aria-hidden="true" className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
    </button>
  );
}
