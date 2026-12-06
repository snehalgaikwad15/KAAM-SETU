import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, Menu, Sparkles, UserCheck, X, LogOut, LayoutDashboard } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { lang, changeLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'worker'
      ? '/dashboard/worker'
      : user?.role === 'customer'
      ? '/dashboard/customer'
      : user?.role === 'admin'
      ? '/dashboard/admin'
      : '/login';

  const handleNavSection = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkCls =
    'text-sm font-semibold text-slate-700 hover:text-saffron-600 transition-colors px-2 py-1';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-5">
          <Link to="/" className={navLinkCls}>
            {t.nav.home}
          </Link>
          <Link to="/workers" className={navLinkCls}>
            {t.nav.findWorkers}
          </Link>
          <Link to="/ai-match" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-saffron-600 px-2.5 py-1 rounded-full bg-saffron-50 border border-saffron-200/70">
            <Sparkles className="h-3.5 w-3.5 text-saffron-500" />
            {t.nav.aiMatch}
          </Link>
          <Link to="/register/worker" className={navLinkCls}>
            {t.nav.becomeWorker}
          </Link>
          <button type="button" onClick={() => handleNavSection('#how-it-works')} className={navLinkCls}>
            {t.nav.howItWorks}
          </button>
          <button type="button" onClick={() => handleNavSection('#about-us')} className={navLinkCls}>
            {t.nav.aboutUs}
          </button>
        </nav>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Language Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <Globe className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
            {[
              { code: 'en', label: 'EN' },
              { code: 'hi', label: 'हिं' },
              { code: 'mr', label: 'म' }
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => changeLanguage(item.code)}
                className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                  lang === item.code
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <Link to={dashboardPath} className="btn-navy py-2 px-4 text-xs sm:text-sm">
                <LayoutDashboard className="h-4 w-4" />
                {t.nav.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline py-2 px-3 text-xs sm:text-sm"
                title={t.nav.logout}
              >
                <LogOut className="h-4 w-4 text-slate-600" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary py-2.5 px-4 text-sm">
              <UserCheck className="h-4 w-4" />
              {t.nav.loginRegister}
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <select
            aria-label="Select Language"
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-navy-900"
          >
            <option value="en">EN</option>
            <option value="hi">हिं</option>
            <option value="mr">मरा</option>
          </select>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden space-y-2">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            {t.nav.home}
          </Link>
          <Link to="/workers" onClick={() => setMobileOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            {t.nav.findWorkers}
          </Link>
          <Link to="/ai-match" onClick={() => setMobileOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-saffron-600 bg-saffron-50">
            ✨ {t.nav.aiMatch}
          </Link>
          <Link to="/register/worker" onClick={() => setMobileOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            {t.nav.becomeWorker}
          </Link>
          <button type="button" onClick={() => handleNavSection('#how-it-works')} className="block w-full text-left rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            {t.nav.howItWorks}
          </button>
          <button type="button" onClick={() => handleNavSection('#about-us')} className="block w-full text-left rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            {t.nav.aboutUs}
          </button>
          <div className="pt-2 border-t border-slate-200 flex gap-2">
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="btn-navy flex-1 py-2.5 text-sm">
                  {t.nav.dashboard}
                </Link>
                <button type="button" onClick={handleLogout} className="btn-outline py-2.5 px-4 text-sm">
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full py-2.5 text-sm">
                {t.nav.loginRegister}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
