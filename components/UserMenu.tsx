import React, { useRef, useEffect } from 'react';
import { LogOut, Settings, User, HelpCircle, RefreshCw } from 'lucide-react';
import { UserProfile } from '../types';

interface UserMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  user: UserProfile;
  onProfileClick: () => void;
  onSettingsClick: () => void;
}

const UserMenu: React.FC<UserMenuProps> = ({ isOpen, onClose, onLogout, user, onProfileClick, onSettingsClick }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      ref={menuRef}
      className="absolute right-0 top-12 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
      </div>

      <div className="py-1">
        <button 
          onClick={() => {
            onProfileClick();
            onClose();
          }}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
        >
          <User className="h-4 w-4" />
          Profile
        </button>
        <button 
          onClick={() => {
            onSettingsClick();
            onClose();
          }}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>
        <button className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2">
          <HelpCircle className="h-4 w-4" />
          Help & Support
        </button>
        <button 
          onClick={() => window.location.reload()}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Reload App
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 py-1">
        <button 
          onClick={onLogout}
          className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default UserMenu;