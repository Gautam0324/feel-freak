import React from 'react';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import { Sun, Moon, Laptop, Check, Sparkles } from 'lucide-react';

interface ThemeOption {
  id: ThemeMode;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  title: string;
  subtitle: string;
  tag: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    icon: Sun,
    title: 'Light',
    subtitle: "Use the application's light appearance with clean, bright clarity.",
    tag: '☀️ Light',
  },
  {
    id: 'dark',
    icon: Moon,
    title: 'Dark',
    subtitle: "Use the application's dark appearance for high-contrast immersion.",
    tag: '🌙 Dark',
  },
  {
    id: 'system',
    icon: Laptop,
    title: 'System',
    subtitle: 'Automatically follow your operating system appearance preference.',
    tag: '⚙️ System',
  },
];

export const ThemeSelector: React.FC = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            Appearance
          </span>
          <span className="text-xs font-mono text-neutral-400">
            Current: <strong className="text-amber-500 capitalize">{theme}</strong> ({resolvedTheme} active)
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black  tracking-tight uppercase" style={{ color: 'var(--color-text-primary)' }}>
          Customize how FeelFreak looks & feels
        </h2>
        <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Select your preferred interface mode. Updates apply globally and instantly across all arena views.
        </p>
      </div>

      {/* Selectable Options Radio Cards */}
      <div
        role="radiogroup"
        aria-label="Theme selection"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = theme === opt.id;

          return (
            <div
              key={opt.id}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              id={`theme-option-${opt.id}`}
              onClick={() => setTheme(opt.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setTheme(opt.id);
                }
              }}
              className={`group relative p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between select-none outline-none focus-visible:ring-2 focus-visible:ring-amber-500 hover:scale-[1.02] ${
                isSelected
                  ? 'border-amber-500 shadow-lg'
                  : 'hover:border-amber-500/50'
              }`}
              style={{
                backgroundColor: isSelected ? 'var(--color-surface-secondary)' : 'var(--color-surface)',
                borderColor: isSelected ? '#f59e0b' : 'var(--color-border)',
                boxShadow: isSelected ? '0 10px 25px -5px rgba(245, 158, 11, 0.15)' : 'var(--shadow-card)',
              }}
            >
              {/* Top Row: Icon & Status Checkmark */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:rotate-6 ${
                    isSelected
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'bg-neutral-800/20 text-neutral-400'
                  }`}
                  style={{
                    backgroundColor: isSelected ? '#f59e0b' : 'var(--pill-bg)',
                    color: isSelected ? '#000000' : 'var(--color-text-primary)',
                  }}
                >
                  <Icon size={24} />
                </div>

                <div className="flex items-center gap-1.5">
                  {isSelected ? (
                    <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-black shadow animate-in zoom-in-50 duration-200">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  ) : (
                    <div
                      className="w-6 h-6 rounded-full border-2 transition-colors group-hover:border-amber-500"
                      style={{ borderColor: 'var(--color-border)' }}
                    />
                  )}
                </div>
              </div>

              {/* Middle: Title & Description */}
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center gap-2">
                  <h3
                    className="text-base font-black tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {opt.title}
                  </h3>
                  {opt.id === 'system' && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold uppercase">
                      Auto
                    </span>
                  )}
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {opt.subtitle}
                </p>
              </div>

              {/* Bottom: Mini Visual Mockup Preview */}
              <div
                className="pt-3 border-t rounded-lg p-2 flex items-center justify-between text-[10px] font-mono"
                style={{
                  borderColor: 'var(--color-border-subtle)',
                  backgroundColor: 'var(--color-bg-primary)',
                }}
              >
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {opt.id === 'light' ? 'Bright & Crisp' : opt.id === 'dark' ? 'Cyberpunk Glow' : 'OS Matched'}
                </span>
                <span className="font-bold text-amber-500">
                  {isSelected ? 'ACTIVE' : 'SELECT'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Preview / Instant Contrast Showcase */}
      <div
        className="p-5 rounded-2xl border transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold font-mono uppercase" style={{ color: 'var(--color-text-primary)' }}>
              Theme Preview Card
            </span>
          </div>
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase"
            style={{ backgroundColor: 'var(--pill-bg)', color: 'var(--color-text-secondary)' }}
          >
            Live Resolved: {resolvedTheme}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div
            className="p-3.5 rounded-xl border flex flex-col justify-between space-y-2"
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <span className="text-[10px] font-mono uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>
              Sample Arena Card
            </span>
            <p className="font-bold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
              "AGI will fundamentally restructure capital formation within 36 months."
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">
                68% PRO
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono text-[10px] font-bold">
                32% CON
              </span>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl border flex flex-col justify-between space-y-2"
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <span className="text-[10px] font-mono uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>
              Interactive Elements
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg text-white font-bold font-mono text-[11px] shadow-sm hover:opacity-95 cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                }}
              >
                Action Button
              </button>
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg border font-medium font-mono text-[11px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                Secondary
              </button>
            </div>
            <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
              Instant zero-reload switching preserves all state, animations, and typography.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
