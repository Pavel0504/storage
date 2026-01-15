import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Theme } from '../types';

export default function ThemeDemo() {
  const { theme, setTheme, effectiveTheme } = useTheme();

  const themeOptions = [
    { value: Theme.Light, icon: Sun, label: 'Светлая' },
    { value: Theme.Dark, icon: Moon, label: 'Темная' },
    { value: Theme.Auto, icon: Monitor, label: 'Авто' },
  ];

  const colors = [
    { name: 'Primary', class: 'bg-bg-primary text-text-primary' },
    { name: 'Secondary', class: 'bg-bg-secondary text-text-primary' },
    { name: 'Tertiary', class: 'bg-bg-tertiary text-text-primary' },
    { name: 'Elevated', class: 'bg-bg-elevated text-text-primary' },
    { name: 'Accent', class: 'bg-accent-primary text-text-inverse' },
  ];

  const textColors = [
    { name: 'Primary', class: 'text-text-primary' },
    { name: 'Secondary', class: 'text-text-secondary' },
    { name: 'Tertiary', class: 'text-text-tertiary' },
  ];

  const statusColors = [
    { name: 'Success', class: 'bg-success text-text-inverse' },
    { name: 'Warning', class: 'bg-warning text-text-inverse' },
    { name: 'Error', class: 'bg-error text-text-inverse' },
    { name: 'Info', class: 'bg-info text-text-inverse' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-bg-elevated rounded-lg shadow-lg p-6 mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Система тем
          </h1>
          <p className="text-text-secondary mb-6">
            Демонстрация работы системы тем с CSS переменными
          </p>

          <div className="flex gap-4 mb-6">
            {themeOptions.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
                  theme === value
                    ? 'bg-accent-primary text-text-inverse shadow-md'
                    : 'bg-bg-secondary text-text-primary hover:bg-bg-hover'
                }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <p className="text-text-tertiary text-sm">
            Текущая тема: {theme} (активная: {effectiveTheme})
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Фоновые цвета
            </h2>
            <div className="space-y-3">
              {colors.map(({ name, class: className }) => (
                <div
                  key={name}
                  className={`${className} p-4 rounded-md border border-border-primary`}
                >
                  {name}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Цвета текста
            </h2>
            <div className="space-y-3 bg-bg-primary p-4 rounded-md">
              {textColors.map(({ name, class: className }) => (
                <div key={name} className={`${className} text-lg`}>
                  {name} text color
                </div>
              ))}
            </div>
          </div>

          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Статусные цвета
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {statusColors.map(({ name, class: className }) => (
                <div
                  key={name}
                  className={`${className} p-3 rounded-md text-center font-semibold`}
                >
                  {name}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Тени</h2>
            <div className="space-y-4">
              {['sm', 'md', 'lg', 'xl'].map((size) => (
                <div
                  key={size}
                  className={`bg-bg-primary p-4 rounded-md shadow-${size}`}
                >
                  <span className="text-text-primary">Shadow {size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Hover эффекты
            </h2>
            <div className="space-y-3">
              <button className="w-full bg-accent-primary hover:bg-accent-hover text-text-inverse p-3 rounded-md transition-colors">
                Accent Button
              </button>
              <div className="bg-bg-secondary hover:bg-bg-hover p-4 rounded-md transition-all cursor-pointer transform hover:-translate-y-1 hover:shadow-lg">
                Card with hover effect
              </div>
            </div>
          </div>

          <div className="bg-bg-elevated rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Анимации
            </h2>
            <div className="space-y-3">
              <div className="bg-accent-primary text-text-inverse p-3 rounded-md animate-fade-in">
                Fade In
              </div>
              <div className="bg-info text-text-inverse p-3 rounded-md animate-scale-in">
                Scale In
              </div>
              <div className="bg-success text-text-inverse p-3 rounded-md animate-slide-in-up">
                Slide In Up
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-bg-elevated rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Responsive Breakpoints
          </h2>
          <div className="space-y-2">
            <div className="mobile:block tablet:hidden desktop:hidden bg-error text-text-inverse p-3 rounded-md">
              Mobile (≤768px)
            </div>
            <div className="mobile:hidden tablet:block desktop:hidden bg-warning text-text-inverse p-3 rounded-md">
              Tablet (768-1024px)
            </div>
            <div className="mobile:hidden tablet:hidden desktop:block bg-success text-text-inverse p-3 rounded-md">
              Desktop (≥1024px)
            </div>
          </div>
        </div>

        <div className="mt-8 bg-bg-elevated rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Система Spacing (8px)
          </h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 6, 8, 12, 16].map((multiplier) => (
              <div key={multiplier} className="flex items-center gap-4">
                <span className="text-text-secondary w-16">
                  {multiplier * 8}px
                </span>
                <div
                  className="bg-accent-primary h-8"
                  style={{ width: `${multiplier * 8}px` }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-bg-elevated rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Типография
          </h2>
          <div className="space-y-4">
            <div className="text-text-primary text-3xl font-bold">
              Heading 1 (3xl)
            </div>
            <div className="text-text-primary text-2xl font-bold">
              Heading 2 (2xl)
            </div>
            <div className="text-text-primary text-xl font-bold">
              Heading 3 (xl)
            </div>
            <div className="text-text-primary text-lg">Body Large (lg)</div>
            <div className="text-text-primary text-base">Body Base</div>
            <div className="text-text-secondary text-sm">Body Small (sm)</div>
            <div className="text-text-tertiary text-xs">Caption (xs)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
