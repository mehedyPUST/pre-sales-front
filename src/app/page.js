'use client';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import {
  FiBarChart2,
  FiUsers,
  FiCheckCircle,
  FiLayers,
  FiArrowRight,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { useState, useEffect } from 'react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingInfo, setPendingInfo] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('pendingApproval');
      if (raw) setPendingInfo(JSON.parse(raw));
    } catch {}
    // also from query
    const q = new URLSearchParams(window.location.search);
    if (q.get('pending') === '1' && !localStorage.getItem('pendingApproval')) {
      setPendingInfo({ email: '', at: new Date().toISOString() });
    }
  }, []);

  const clearPending = () => {
    localStorage.removeItem('pendingApproval');
    setPendingInfo(null);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/');
    }
  };


  const dashboardHref = user
    ? {
        boss: '/boss/dashboard',
        project_manager: '/manager/dashboard',

        engineer: '/engineer/dashboard',
      }[user.role] || '/auth/login'
    : null;

  const features = [
    {
      icon: FiLayers,
      title: 'Project lifecycle',
      desc: 'Create projects, assign steps, track progress from start to win/loss.',
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      icon: FiUsers,
      title: 'Role-based access',
      desc: 'Boss analytics, Manager control, Engineer step updates — clear permissions.',
      color: 'bg-purple-100 text-purple-700',
    },
    {
      icon: FiBarChart2,
      title: 'Live analytics',
      desc: 'Win rate, system breakdown, and progress charts for leadership.',
      color: 'bg-orange-100 text-orange-700',
    },
    {
      icon: FiCheckCircle,
      title: 'Step tracking',
      desc: 'Engineers mark steps done; progress and status update automatically.',
      color: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-emerald-500/25">
              PS
            </div>
            <span className="font-bold text-slate-800 tracking-tight">PSPMS</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-2">
            <a href="#features" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100">
              Features
            </a>
            <a href="#how" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100">
              How it works
            </a>
            {!loading && user ? (
              <Link
                href={dashboardHref}
                className="ml-2 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
              >
                Go to Dashboard <FiArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-emerald-700 rounded-lg hover:bg-slate-100"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="ml-1 inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                >
                  Register
                </Link>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
            <a href="#features" className="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="#how" className="block px-3 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            {!loading && user ? (
              <Link href={dashboardHref} className="block px-3 py-2.5 text-sm font-semibold text-emerald-700 rounded-lg hover:bg-emerald-50" onClick={() => setMenuOpen(false)}>
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className="block px-3 py-2.5 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-50" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
                <Link href="/auth/register" className="block px-3 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl text-center" onClick={() => setMenuOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </header>


      {/* Pending approval banner */}
      {pendingInfo && !user && (
        <div className="bg-orange-50 border-b border-orange-200">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-orange-800">Account pending admin approval</p>
              <p className="text-sm text-orange-700/90 mt-0.5">
                {pendingInfo.email
                  ? `We received your registration for ${pendingInfo.email}. `
                  : 'Your registration was submitted. '}
                An admin must approve your account before you can sign in. Please check back later.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link
                href="/auth/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-orange-200 text-orange-800 hover:bg-orange-100"
              >
                Try sign in
              </Link>
              <button
                type="button"
                onClick={clearPending}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-orange-700 hover:bg-orange-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
        <div className="absolute top-40 -left-24 w-80 h-80 rounded-full bg-purple-400/15 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1 mb-5">
              Pre-Sales Project Management
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              Track pre-sales work from{' '}
              <span className="text-emerald-600">brief to win</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed">
              Digital workflow for engineering teams — assign steps, monitor progress,
              review submissions, and measure win/loss performance in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {!loading && user ? (
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
                >
                  Open Dashboard <FiArrowRight size={18} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
                  >
                    Get started <FiArrowRight size={18} />
                  </Link>
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 shadow-sm"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white border-y border-slate-100 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Built for pre-sales teams</h2>
          <p className="text-slate-500 text-center mb-10 max-w-lg mx-auto text-sm">
            Everything managers, engineers, and leadership need to run tender and proposal work.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 hover:shadow-md transition-shadow">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-10">How it works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Manager creates project', desc: 'Set client, system, deadline, and assign engineers to each step.' },
              { step: '02', title: 'Engineers update steps', desc: 'Mark work done with remarks. Progress calculates automatically.' },
              { step: '03', title: 'Review & close', desc: 'Manager reviews, requests revision, or marks Won / Lost.' },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl bg-white border border-slate-200 p-6">
                <span className="text-3xl font-bold text-emerald-200">{s.step}</span>
                <h3 className="font-semibold text-slate-800 mt-2 mb-1">{s.title}</h3>
                <p className="text-sm text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 px-8 py-12 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to digitize pre-sales?</h2>
            <p className="text-slate-300 text-sm mb-6 max-w-md mx-auto">
              Create an account and start tracking projects in minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-400"
              >
                Register free
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-white/10 text-white hover:bg-white/15 border border-white/20"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400">
        Pre-Sales Project Management System · PSPMS
      </footer>
    </div>
  );
}
