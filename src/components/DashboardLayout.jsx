'use client';
import { useState, useEffect, createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import {
  FiHome,
  FiFolder,
  FiPlusCircle,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiBarChart2,
  FiUsers,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
} from 'react-icons/fi';

const PageTitleContext = createContext({ title: '', setTitle: () => { } });

/** Call from any dashboard page to set the top-bar title without remounting the shell */
export function usePageTitle(title) {
  const { setTitle } = useContext(PageTitleContext);
  useEffect(() => {
    if (title) setTitle(title);
    return () => setTitle('');
  }, [title, setTitle]);
}

/**
 * Dashboard shell
 * ┌────────┬─────────────────────┐
 * │ Logo   │ Top bar             │
 * ├────────┼─────────────────────┤
 * │ Side   │ Content (full width)│
 * │ bar    │ + footer            │
 * └────────┴─────────────────────┘
 */
export default function DashboardLayout({ children, title: titleProp }) {
  const { user, loading, logout, isBoss, isManager, isEngineer } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState('');
  const title = titleProp || pageTitle || 'Dashboard';

  useEffect(() => {
    if (!loading && !user) router.replace('/auth/login');
  }, [loading, user, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="spinner" />
      </div>
    );
  }

  const navItems = [{ href: '/', label: 'Home Page', icon: FiHome }];
  if (isBoss) {
    navItems.push(
      { href: '/boss/dashboard', label: 'Analytics', icon: FiBarChart2 },
      { href: '/boss/users', label: 'User Approvals', icon: FiUsers }
    );
  }
  if (isManager) {
    navItems.push(
      { href: '/manager/dashboard', label: 'Dashboard', icon: FiBarChart2 },
      { href: '/manager/projects', label: 'Projects', icon: FiFolder },
      { href: '/manager/projects/new', label: 'New Project', icon: FiPlusCircle }
    );
  }
  if (isEngineer) {
    navItems.push({ href: '/engineer/dashboard', label: 'My Projects', icon: FiFolder });
  }

  const roleLabel =
    {
      boss: 'Boss / CEO',
      project_manager: 'Project Manager',
      engineer: 'Engineer',
    }[user?.role] || user?.role;

  const sideWPx = collapsed ? '72px' : '240px';
  const year = new Date().getFullYear();

  const NavLinks = ({ compact }) => (
    <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
      <p
        className={`px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 ${compact ? 'text-center px-0' : ''
          }`}
      >
        {compact ? '·' : 'Menu'}
      </p>
      {navItems.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== '/' && pathname.startsWith(item.href + '/'));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            onClick={() => setMobileOpen(false)}
            prefetch={true}
            className={`flex items-center gap-3 rounded-xl text-sm font-medium transition-all ${compact ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
              } ${active
                ? 'bg-brand-500/15 text-brand-300 shadow-sm'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
          >
            <Icon size={18} className={active ? 'text-brand-400 shrink-0' : 'shrink-0'} />
            {!compact && <span className="truncate">{item.label}</span>}
            {!compact && active && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  const Footer = () => (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <FiShield size={14} className="text-brand-600 shrink-0" />
          <span>
            <span className="font-semibold text-slate-700">PSPMS</span>
            <span className="mx-1.5 text-slate-300">·</span>
            Pre-Sales Project Management
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>© {year} All rights reserved</span>
          <span className="hidden sm:inline text-slate-300">·</span>
          <span className="text-slate-400">{roleLabel}</span>
        </div>
      </div>
    </footer>
  );

  return (
    <PageTitleContext.Provider value={{ title, setTitle: setPageTitle }}>
      <div className="h-screen overflow-hidden bg-slate-50">
        {/* ========== DESKTOP ========== */}
        <div
          className="hidden lg:grid h-screen"
          style={{
            gridTemplateColumns: `${sideWPx} 1fr`,
            gridTemplateRows: '64px 1fr',
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            className="sticky top-0 z-40 h-16 bg-slate-900 border-b border-white/10 border-r border-white/5 flex items-center px-4 gap-2.5 hover:bg-slate-800/80 transition-colors"
            title="Home"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-brand-500/30 shrink-0">
              PS
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-bold text-white tracking-tight block leading-tight">PSPMS</span>
                <span className="text-[10px] text-slate-500 leading-none">Pre-Sales</span>
              </div>
            )}
          </Link>

          {/* Top bar */}
          <div className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between px-5 lg:px-8 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? <FiChevronRight size={18} /> : <FiChevronLeft size={18} />}
              </button>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-slate-800 truncate leading-tight">
                  {title}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-slate-800 leading-tight">{user?.name}</p>
                <p className="text-xs text-slate-400">{roleLabel}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center text-white shadow-sm">
                <FiUser size={16} />
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Logout"
              >
                <FiLogOut size={18} />
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="sticky top-16 z-30 h-[calc(100vh-64px)] bg-slate-900 border-r border-white/5 flex flex-col overflow-hidden">
            <NavLinks compact={collapsed} />
            <div className={`p-3 border-t border-white/10 ${collapsed ? 'flex justify-center' : ''}`}>
              {!collapsed ? (
                <div className="flex items-center gap-2.5 px-1">
                  <div className="w-8 h-8 rounded-lg bg-accent-600/90 flex items-center justify-center text-white shrink-0">
                    <FiUser size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{roleLabel}</p>
                  </div>
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-accent-600/90 flex items-center justify-center text-white mx-auto">
                  <FiUser size={14} />
                </div>
              )}
            </div>
          </div>

          {/* Main content — full remaining width */}
          <div className="h-[calc(100vh-64px)] overflow-y-auto bg-slate-50 flex flex-col">
            <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5 lg:py-6">
              {children}
            </main>
            <Footer />
          </div>
        </div>

        {/* ========== MOBILE ========== */}
        <div className="lg:hidden flex flex-col h-screen">
          <div className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200 flex items-center px-3 gap-3">
            <button
              type="button"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu size={20} />
            </button>
            <Link
              href="/"
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-xs shrink-0"
              title="Home"
            >
              PS
            </Link>
            <h1 className="text-base font-bold text-slate-800 truncate flex-1">
              {title}
            </h1>
            <button
              type="button"
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-600"
              aria-label="Logout"
            >
              <FiLogOut size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
            <main className="flex-1 w-full px-4 py-4">{children}</main>
            <Footer />
          </div>

          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex">
              <div
                className="absolute inset-0 bg-slate-900/50"
                onClick={() => setMobileOpen(false)}
              />
              <div className="relative w-64 max-w-[80vw] h-full bg-slate-900 flex flex-col shadow-2xl">
                <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
                  <Link
                    href="/"
                    className="flex items-center gap-2"
                    title="Home"
                    onClick={() => setMobileOpen(false)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-xs">
                      PS
                    </div>
                    <span className="font-bold text-white">PSPMS</span>
                  </Link>
                  <button
                    type="button"
                    className="p-1.5 text-slate-400"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                  >
                    <FiX size={18} />
                  </button>
                </div>
                <NavLinks compact={false} />
                <div className="p-4 border-t border-white/10">
                  <p className="text-sm font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400">{roleLabel}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTitleContext.Provider>
  );
}
