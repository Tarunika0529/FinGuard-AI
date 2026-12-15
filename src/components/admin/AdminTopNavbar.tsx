import { LogOut, Menu, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const adminTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/organizations': 'Organization Management',
  '/admin/access': 'Access Management',
  '/admin/analysts': 'Analyst Management',
  '/admin/alerts-reports': 'Support Requests',
  '/admin/settings': 'Settings',
};

const mobileLinks = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/organizations', label: 'Organization Management' },
  { to: '/admin/access', label: 'Access Management' },
  { to: '/admin/analysts', label: 'Analyst Management' },
  { to: '/admin/alerts-reports', label: 'Support Requests' },
  { to: '/admin/settings', label: 'Settings' },
];

export const AdminTopNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pageTitle = adminTitles[location.pathname] ?? 'Admin Console';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="border-b border-slate-800/90 bg-[#020817]/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 lg:hidden"
            aria-label="Toggle admin navigation"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Admin Console
          </div>
          <div className="hidden items-center gap-2 text-sm text-slate-400 md:flex">
            <span>/</span>
            <span className="font-medium text-slate-100">{pageTitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            ADMIN ROLE
          </div>

          <div className="hidden items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 sm:flex">
            <UserCircle2 className="h-7 w-7 text-cyan-400" />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{user?.name}</div>
              <div className="truncate text-[11px] text-slate-400">{user?.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-red-500/50 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="grid gap-1 border-t border-slate-800 bg-[#020817] px-4 py-3 lg:hidden">
          {mobileLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm ${
                  isActive ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-300 hover:bg-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};
