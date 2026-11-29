import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  CalendarClock,
  FileCheck2,
  Bot,
  UserCircle,
  Wifi,
  WifiOff,
  LogOut,
  LogIn,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { UI_LANGUAGES } from '../i18n';

export default function Navbar({
  activeTab,
  setActiveTab,
  student,
  onOpenAuth,
  onLogout,
  lowBandwidth,
  setLowBandwidth,
  darkMode,
  setDarkMode,
  uiLanguage,
  setUiLanguage,
  t,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    ...(student
      ? [{ id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard }]
      : []),
    { id: 'discover', label: t.nav.discover, icon: Compass },
    ...(student
      ? [
          { id: 'tracker', label: t.nav.tracker, icon: CalendarClock },
          { id: 'documents', label: t.nav.documents, icon: FileCheck2 },
        ]
      : []),
    { id: 'buddy', label: t.nav.buddy, icon: Bot },
  ];

  const mobileNavItems = [
    ...navItems,
    ...(student ? [{ id: 'profile', label: t.nav.profile, icon: UserCircle }] : []),
  ];

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  const initials = student?.full_name
    ? student.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-[#FDFBF7]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => handleNav(student ? 'dashboard' : 'landing')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <BrandLogo size="md" />
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-zinc-900">
              Open<span className="text-teal-800">Door</span>
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-teal-900/10 text-teal-900 ring-1 ring-teal-900/15'
                    : 'text-zinc-600 hover:bg-stone-200/60 hover:text-zinc-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-teal-800" />
            <select
              value={uiLanguage}
              onChange={(e) => setUiLanguage(e.target.value)}
              aria-label="Change Website Language"
              className="h-9 max-w-[105px] rounded-xl border border-stone-200 bg-white pl-7 pr-2 text-xs font-semibold text-zinc-700 focus:border-teal-700 focus:outline-none"
            >
              {UI_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short} — {l.code}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Dark Mode"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-zinc-700 transition-colors hover:bg-stone-100"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-teal-800" />
            )}
          </button>

          <button
            onClick={() => setLowBandwidth(!lowBandwidth)}
            title={lowBandwidth ? 'Lite Mode: On (Click to turn off)' : 'Enable Lite Mode (Data Saver)'}
            aria-label="Toggle Lite Mode"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              lowBandwidth
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-stone-200 bg-white text-zinc-600 hover:bg-stone-100'
            }`}
          >
            {lowBandwidth ? (
              <WifiOff className="h-4 w-4 text-amber-700" />
            ) : (
              <Wifi className="h-4 w-4" />
            )}
          </button>

          {student ? (
            <div className="hidden items-center gap-2 md:flex">
              <button
                onClick={() => handleNav('profile')}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 transition ${
                  activeTab === 'profile'
                    ? 'bg-teal-900 text-[#FDFBF7] ring-teal-900'
                    : 'bg-amber-100 text-amber-900 ring-amber-300 hover:bg-amber-200'
                }`}
                title={`${student.full_name} — View Profile`}
              >
                {initials || 'S'}
              </button>
              <button
                onClick={onLogout}
                title={t.nav.logout}
                aria-label={t.nav.logout}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-zinc-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-900 px-4 text-sm font-semibold text-[#FDFBF7] shadow-sm hover:bg-teal-950"
            >
              <LogIn className="h-4 w-4" />
              {t.nav.signIn}
            </button>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
            {student && (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
