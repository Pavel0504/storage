import { useState, useEffect } from 'react';
import { ArrowLeft, Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Theme } from '../../types';
import { BreadcrumbItem } from '../../types';
import { formatDateMSK } from '../../utils/formatters';
import Breadcrumbs from '../Breadcrumbs/Breadcrumbs';
import ProfileMenu from '../ProfileMenu/ProfileMenu';

interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (item: BreadcrumbItem) => void;
  onBack?: () => void;
  showBackButton?: boolean;
}

export default function Header({
  breadcrumbs,
  onNavigate,
  onBack,
  showBackButton = false,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const themeOptions = [
    { value: Theme.Light, icon: Sun, label: 'Светлая' },
    { value: Theme.Dark, icon: Moon, label: 'Темная' },
    { value: Theme.Auto, icon: Monitor, label: 'Авто' },
  ];

  return (
    <header className="bg-bg-elevated border-b border-border-primary shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {showBackButton && onBack && (
              <button
                onClick={onBack}
                className="p-2 rounded-md bg-bg-secondary hover:bg-accent-primary hover:text-text-inverse text-text-primary flex-shrink-0 transition-all duration-200 transform hover:scale-105 active:scale-95 animate-slide-in-down border border-border-primary hover:border-accent-primary shadow-sm hover:shadow-md"
                title="Назад"
              >
                <ArrowLeft size={20} />
              </button>
            )}

            <div className="flex-1 min-w-0 mobile:hidden tablet:block">
              <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
            </div>

            <div className="mobile:block tablet:hidden desktop:hidden flex-1">
              <h1 className="text-lg font-semibold text-text-primary truncate">
                {breadcrumbs[breadcrumbs.length - 1]?.name || 'Главная'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-text-secondary text-sm mobile:hidden tablet:block">
              {formatDateMSK(currentTime)}
            </div>

            <div className="flex gap-1 mobile:hidden tablet:flex">
              {themeOptions.map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={`p-2 rounded-md transition-all ${
                    theme === value
                      ? 'bg-accent-primary text-text-inverse'
                      : 'bg-bg-secondary text-text-primary hover:bg-bg-hover'
                  }`}
                  title={label}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>

            <div className="mobile:flex tablet:hidden desktop:hidden">
              <button
                onClick={() => {
                  const themes = [Theme.Light, Theme.Dark, Theme.Auto];
                  const currentIndex = themes.indexOf(theme);
                  const nextIndex = (currentIndex + 1) % themes.length;
                  setTheme(themes[nextIndex]);
                }}
                className="p-2 rounded-md bg-bg-secondary hover:bg-bg-hover transition-colors"
                title="Сменить тему"
              >
                {theme === Theme.Light ? (
                  <Sun size={18} className="text-text-primary" />
                ) : theme === Theme.Dark ? (
                  <Moon size={18} className="text-text-primary" />
                ) : (
                  <Monitor size={18} className="text-text-primary" />
                )}
              </button>
            </div>

            <ProfileMenu />
          </div>
        </div>

        <div className="mt-2 mobile:block tablet:hidden">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        </div>
      </div>
    </header>
  );
}
