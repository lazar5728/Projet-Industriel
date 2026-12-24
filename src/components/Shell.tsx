import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { RouteKey } from '../types';
import { MaterialIcon } from './Badges';

const NAV_ITEMS: Array<{
  key: RouteKey;
  label: string;
  icon: string;
  badge?: string;
}> = [
  { key: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
  { key: 'recognition', label: 'Reconnaissance IA', icon: 'center_focus_strong', badge: 'IA' },
  { key: 'vehicles', label: 'Gestion des véhicules', icon: 'directions_car' },
  { key: 'access-control', label: 'Contrôle des accès', icon: 'verified_user' },
  { key: 'history', label: 'Historique des passages', icon: 'history' },
  { key: 'visitors', label: 'Gestion des visiteurs', icon: 'badge' },
  { key: 'users', label: 'Utilisateurs', icon: 'group' },
  { key: 'stats', label: 'Statistiques et analyses', icon: 'bar_chart' },
  { key: 'settings', label: 'Paramètres', icon: 'settings' },
];

const ROUTE_TITLES: Record<RouteKey, string> = {
  dashboard: 'Tableau de bord',
  recognition: 'Reconnaissance intelligente',
  vehicles: 'Gestion des véhicules',
  'access-control': 'Contrôle des accès',
  history: 'Historique des passages',
  visitors: 'Gestion des visiteurs',
  users: 'Utilisateurs',
  stats: 'Statistiques et analyses',
  settings: 'Paramètres',
  login: 'Connexion',
};

const MOBILE_NAV: Array<{
  key: RouteKey;
  label: string;
  icon: string;
}> = [
  { key: 'dashboard', label: 'Accueil', icon: 'dashboard' },
  { key: 'recognition', label: 'Scanner IA', icon: 'center_focus_strong' },
  { key: 'access-control', label: 'Accès', icon: 'verified_user' },
  { key: 'vehicles', label: 'Véhicules', icon: 'directions_car' },
];

export function Shell({ children }: { children: ReactNode }) {
  const {
    route,
    navigate,
    globalSearch,
    setGlobalSearch,
    notifications,
    markAllNotificationsRead,
    currentUserName,
    settings,
    logout,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const mobileNotifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials = currentUserName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'SM';

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const clickedDesktopNotif = notifRef.current?.contains(e.target as Node) ?? false;
      const clickedMobileNotif = mobileNotifRef.current?.contains(e.target as Node) ?? false;
      if (!clickedDesktopNotif && !clickedMobileNotif) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim() && route !== 'vehicles' && route !== 'history') {
      navigate('history');
    }
  };

  const renderNavList = (onItemClick?: () => void) => (
    <nav aria-label="Navigation principale" className="p-3 flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = route === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              navigate(item.key);
              onItemClick?.();
            }}
            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded text-left transition-colors duration-150 whitespace-nowrap ${
              active
                ? 'bg-primary text-on-primary font-label text-label-lg'
                : 'text-on-navy/85 hover:bg-navy-hover hover:text-on-navy font-body text-body-md'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <MaterialIcon
                name={item.icon}
                className={`text-[20px] shrink-0 ${
                  item.badge && !active ? 'text-ai-teal-container' : ''
                }`}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge && (
              <span className="px-1.5 py-0.5 rounded bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm shrink-0">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-navy text-on-navy min-h-screen flex-col justify-between border-r border-navy-border sticky top-0 h-screen overflow-y-auto">
        <div>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="w-full h-16 px-5 flex items-center gap-3 border-b border-navy-border text-left hover:bg-navy-hover transition-colors"
          >
            <div className="w-9 h-9 rounded bg-ai-teal-container text-on-ai-teal-container flex items-center justify-center shrink-0">
              <MaterialIcon name="shield" className="text-[22px]" />
            </div>
            <div className="min-w-0">
              <p className="font-headline text-title-md text-on-navy leading-tight tracking-tight truncate">
                PLATEGUARD AI
              </p>
              <p className="font-body text-body-sm text-on-navy/70 leading-tight truncate">
                Contrôle LAPI &amp; OCR
              </p>
            </div>
          </button>
          {renderNavList()}
        </div>

        <div className="p-4 border-t border-navy-border">
          <div className="p-3 rounded bg-navy-hover flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-on-navy/85">Moteur LAPI</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm">
                Actif
              </span>
            </div>
            <p className="font-body text-body-sm text-on-navy/70">
              4 caméras en ligne — Mode {settings.mode === 'entreprise' ? 'Entreprise' : 'Parking'}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy/60"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[270px] max-w-[82vw] bg-navy text-on-navy h-full flex flex-col justify-between shadow-xl overflow-y-auto">
            <div>
              <div className="h-14 px-4 flex items-center justify-between border-b border-navy-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-ai-teal-container text-on-ai-teal-container flex items-center justify-center shrink-0">
                    <MaterialIcon name="shield" className="text-[18px]" />
                  </div>
                  <span className="font-headline text-label-lg text-on-navy">PLATEGUARD AI</span>
                </div>
                <button
                  type="button"
                  aria-label="Fermer le menu"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded text-on-navy/80 hover:bg-navy-hover"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>
              {renderNavList(() => setDrawerOpen(false))}
            </div>
            <div className="p-4 border-t border-navy-border">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded bg-navy-hover text-on-navy font-label text-label-md hover:opacity-90"
              >
                <MaterialIcon name="logout" className="text-[18px]" />
                <span>Se déconnecter</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex h-16 bg-surface border-b border-outline-variant px-gutter-lg items-center justify-between gap-gutter-md shrink-0 sticky top-0 z-20">
          <h1 className="font-headline text-headline-md text-on-surface whitespace-nowrap shrink-0">
            {ROUTE_TITLES[route]}
          </h1>

          <div className="flex items-center gap-gutter-md">
            <form onSubmit={handleGlobalSearchSubmit} className="relative w-72">
              <MaterialIcon
                name="search"
                className="text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Rechercher une plaque, un véhicule..."
                aria-label="Rechercher"
                className="w-full rounded border-outline bg-surface-container text-on-surface font-body text-body-sm pl-9 pr-3 py-2 focus:border-primary focus:ring-0"
              />
            </form>

            {/* Notifications popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              >
                <MaterialIcon name="notifications" className="text-[20px]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-error text-on-error font-label text-label-sm tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface border border-outline-variant rounded-md shadow-lg p-4 z-30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-label text-label-lg text-on-surface">
                      Notifications ({notifications.length})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-body-sm text-primary hover:underline font-medium"
                      >
                        Tout lire
                      </button>
                    )}
                  </div>
                  <ul className="divide-y divide-outline-variant text-body-sm max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`py-2.5 flex items-start gap-2.5 ${n.read ? 'opacity-65' : ''}`}
                      >
                        <MaterialIcon
                          name={
                            n.type === 'warning'
                              ? 'warning'
                              : n.type === 'error'
                                ? 'cancel'
                                : 'smart_toy'
                          }
                          className={`text-[18px] shrink-0 mt-0.5 ${
                            n.type === 'warning'
                              ? 'text-warning'
                              : n.type === 'error'
                                ? 'text-error'
                                : 'text-ai-teal'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-on-surface font-medium leading-snug">{n.title}</p>
                          <p className="text-on-surface-variant mt-0.5">{n.description}</p>
                        </div>
                        <span className="text-on-surface-variant tabular-nums shrink-0 text-[11px]">
                          {n.timestamp}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative pl-3 border-l border-outline-variant" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-3 text-left rounded hover:bg-surface-container px-2 py-1 transition-colors"
                aria-expanded={profileOpen}
              >
                <div className="text-right">
                  <p className="font-label text-label-md text-on-surface leading-tight whitespace-nowrap">
                    {currentUserName}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant leading-tight whitespace-nowrap">
                    {settings.organizationName}
                  </p>
                </div>
                <div
                  className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0"
                  aria-hidden="true"
                >
                  {initials}
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface border border-outline-variant rounded-md shadow-lg py-2 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('settings');
                    }}
                    className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-body-md text-on-surface hover:bg-surface-container"
                  >
                    <MaterialIcon name="settings" className="text-[18px] text-on-surface-variant" />
                    <span>Paramètres</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('users');
                    }}
                    className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-body-md text-on-surface hover:bg-surface-container"
                  >
                    <MaterialIcon name="group" className="text-[18px] text-on-surface-variant" />
                    <span>Utilisateurs &amp; rôles</span>
                  </button>
                  <div className="my-1 border-t border-outline-variant" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-body-md text-error hover:bg-error-container/40"
                  >
                    <MaterialIcon name="logout" className="text-[18px]" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Compact Navy Header */}
        <header className="lg:hidden h-14 bg-navy text-on-navy px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="w-9 h-9 rounded bg-navy-hover text-on-navy flex items-center justify-center shrink-0"
            >
              <MaterialIcon name="menu" className="text-[20px]" />
            </button>
            <div className="min-w-0">
              <p className="font-headline text-label-lg text-on-navy leading-none truncate">
                PLATEGUARD AI
              </p>
              <p className="font-body text-body-sm text-on-navy/75 leading-tight truncate">
                {ROUTE_TITLES[route]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0" ref={mobileNotifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative w-9 h-9 rounded bg-navy-hover text-on-navy flex items-center justify-center"
            >
              <MaterialIcon name="notifications" className="text-[20px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-error text-on-error font-label text-label-sm flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm"
              aria-label="Profil et paramètres"
            >
              {initials}
            </button>

            {notifOpen && (
              <div className="fixed right-3 left-3 top-16 bg-surface text-on-surface border border-outline-variant rounded-md shadow-lg p-4 z-40">
              <div className="flex items-center justify-between mb-3">
                <span className="font-label text-label-lg text-on-surface">
                  Notifications ({notifications.length})
                </span>
                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-body-sm text-primary hover:underline font-medium"
                    >
                      Tout lire
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-body-sm text-on-surface-variant hover:underline"
                  >
                    Fermer
                  </button>
                </div>
              </div>
              <ul className="divide-y divide-outline-variant text-body-sm max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`py-2.5 flex items-start gap-2.5 ${n.read ? 'opacity-65' : ''}`}
                  >
                    <MaterialIcon
                      name={
                        n.type === 'warning'
                          ? 'warning'
                          : n.type === 'error'
                            ? 'cancel'
                            : 'smart_toy'
                      }
                      className={`text-[18px] shrink-0 mt-0.5 ${
                        n.type === 'warning'
                          ? 'text-warning'
                          : n.type === 'error'
                            ? 'text-error'
                            : 'text-ai-teal'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-on-surface font-medium leading-snug">{n.title}</p>
                      <p className="text-on-surface-variant mt-0.5">{n.description}</p>
                    </div>
                    <span className="text-on-surface-variant tabular-nums shrink-0 text-[11px]">
                      {n.timestamp}
                    </span>
                  </li>
                ))}
              </ul>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-surface border-t border-outline-variant grid grid-cols-4 z-30"
      >
        {MOBILE_NAV.map((item) => {
          const active = route === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(item.key)}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                active
                  ? 'text-primary font-label text-label-sm'
                  : 'text-on-surface-variant font-body text-body-sm'
              }`}
            >
              <MaterialIcon name={item.icon} className="text-[22px]" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
