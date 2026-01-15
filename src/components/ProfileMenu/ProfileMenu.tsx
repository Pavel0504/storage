import { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSettings = () => {
    setIsOpen(false);
    navigate('/settings');
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md bg-bg-secondary hover:bg-bg-hover border border-border-primary transition-all"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="w-8 h-8 rounded-full bg-accent-primary flex items-center justify-center">
          <User size={18} className="text-text-inverse" />
        </div>
        <span className="text-text-primary font-medium mobile:hidden">
          {user?.name}
        </span>
        <ChevronDown
          size={16}
          className={`text-text-secondary transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-bg-elevated rounded-md shadow-xl border border-border-primary overflow-hidden animate-scale-in origin-top-right z-50">
          <div className="p-4 border-b border-border-primary bg-bg-secondary">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-accent-primary flex items-center justify-center">
                <User size={24} className="text-text-inverse" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold truncate">
                  {user?.name}
                </p>
                <p className="text-text-tertiary text-sm truncate">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>

          <div className="py-2">
            <button
              onClick={handleSettings}
              className="w-full flex items-center gap-3 px-4 py-2 text-text-primary hover:bg-bg-hover transition-colors"
            >
              <Settings size={18} />
              <span>Настройки</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 text-error hover:bg-bg-hover transition-colors"
            >
              <LogOut size={18} />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
