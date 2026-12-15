import { NavLink, useNavigate } from 'react-router-dom';
import {
  BellRing,
  Building2,
  ChevronLeft,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_ISSUE_SYNC_EVENT, fetchAdminUnreadIssueCount } from '../../services/api/issueApi';

const adminNavItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/organizations', label: 'Organization Management', icon: Building2 },
  { to: '/admin/access', label: 'Access Management', icon: KeyRound },
  { to: '/admin/analysts', label: 'Analyst Management', icon: Users },
  { to: '/admin/alerts-reports', label: 'Support Requests', icon: BellRing, showBadge: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const AdminSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const refreshUnread = useCallback(() => {
    fetchAdminUnreadIssueCount()
      .then((res) => setUnreadCount(res.unread_count))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshUnread();
    const intervalId = window.setInterval(refreshUnread, 5000);
    window.addEventListener(ADMIN_ISSUE_SYNC_EVENT, refreshUnread);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(ADMIN_ISSUE_SYNC_EVENT, refreshUnread);
    };
  }, [refreshUnread]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={`hidden border-r border-cyan-500/15 bg-[#020817] text-slate-100 shadow-2xl transition-all duration-300 lg:flex lg:flex-col ${
        collapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-800/90 px-4 py-5">
        <div className={`flex items-center gap-3 ${collapsed ? 'w-full justify-center' : ''}`}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-lg shadow-cyan-500/25">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Admin Control
              </div>
              <div className="text-lg font-semibold text-white">FinGuard AI</div>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Toggle admin sidebar"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:bg-slate-900 lg:block"
        >
          <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <nav className="mt-5 flex-1 space-y-1.5 px-3">
        {adminNavItems.map(({ to, label, icon: Icon, showBadge }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/15 text-cyan-200 ring-1 ring-cyan-400/35'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {showBadge && unreadCount > 0 && (
              <span
                className={`${
                  collapsed ? 'absolute right-1.5 top-1.5' : 'ml-auto'
                } inline-flex min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white`}
              >
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800/90 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-3 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
              Platform Governance
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Strict organization isolation &amp; role enforcement active
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => void handleLogout()}
          title={collapsed ? 'Logout' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};
