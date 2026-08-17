import { Bell, ChevronDown, LogOut, Moon, Search, SunMedium, UserCircle2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const pathMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/customers': 'Customers',
  '/investigations': 'Investigations',
  '/graph': 'Graph Explorer',
  '/assistant': 'AI Assistant',
  '/reports': 'Reports',
  '/alerts': 'Alerts',
  '/analytics': 'Analytics',
  '/admin': 'Admin Panel',
};

export const TopNavbar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const currentPage = pathMap[location.pathname] ?? 'Overview';

  return (
    <header className="border-b border-slate-200/80 bg-white/75 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/75">
      <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Operation Console
          </div>
          <nav className="hidden items-center gap-2 text-sm text-slate-500 md:flex dark:text-slate-400">
            <Link to="/dashboard" className="hover:text-blue-500">Home</Link>
            <span>/</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">{currentPage}</span>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden min-w-[220px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-slate-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-400 md:flex">
            <Search className="h-4 w-4" />
            <input
              aria-label="Global search"
              placeholder="Search entities…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button type="button" className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">3</span>
          </button>

          <div className="hidden items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:flex dark:border-slate-700 dark:bg-slate-900">
            <UserCircle2 className="h-8 w-8 text-blue-500" />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.fullName}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{user?.role}</div>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
