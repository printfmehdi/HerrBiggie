import { Moon, Sun } from 'lucide-react';
import { useDarkMode } from '../../hooks/useDarkMode';

export default function ToggleTheme() {
  const [theme, toggle] = useDarkMode();
  const Icon = theme === 'light' ? Moon : Sun;

  return (
    <button aria-label="Toggle theme" onClick={toggle} className="p-2 rounded-lg bg-surface shadow-neumorphic">
      <Icon className="w-5 h-5" />
    </button>
  );
}
