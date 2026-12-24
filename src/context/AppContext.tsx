import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PASSAGES,
  INITIAL_RECOGNITIONS,
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_VEHICLES,
  INITIAL_VISITORS,
} from '../data/initialData';
import type {
  AccessStatus,
  AppSettings,
  AppUser,
  NotificationItem,
  PassageDirection,
  PassageRecord,
  RecognitionEntry,
  RouteKey,
  Vehicle,
  Visitor,
} from '../types';

const STORAGE_KEY = 'plateguard_ai_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  currentUserEmail: string;
  currentUserName: string;
  vehicles: Vehicle[];
  passages: PassageRecord[];
  visitors: Visitor[];
  users: AppUser[];
  notifications: NotificationItem[];
  settings: AppSettings;
  recognitions: RecognitionEntry[];
  barrierOpen: boolean;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        currentUserEmail: parsed.currentUserEmail ?? 's.martin@horizon-industries.fr',
        currentUserName: parsed.currentUserName ?? 'Sophie Martin',
        vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : INITIAL_VEHICLES,
        passages: Array.isArray(parsed.passages) ? parsed.passages : INITIAL_PASSAGES,
        visitors: Array.isArray(parsed.visitors) ? parsed.visitors : INITIAL_VISITORS,
        users: Array.isArray(parsed.users) ? parsed.users : INITIAL_USERS,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_NOTIFICATIONS,
        settings: parsed.settings ? { ...INITIAL_SETTINGS, ...parsed.settings } : INITIAL_SETTINGS,
        recognitions: Array.isArray(parsed.recognitions) ? parsed.recognitions : INITIAL_RECOGNITIONS,
        barrierOpen: parsed.barrierOpen ?? true,
      };
    }
  } catch {
    // Ignore storage read errors and fall back to seed data
  }
  return {
    isAuthenticated: true,
    currentUserEmail: 's.martin@horizon-industries.fr',
    currentUserName: 'Sophie Martin',
    vehicles: INITIAL_VEHICLES,
    passages: INITIAL_PASSAGES,
    visitors: INITIAL_VISITORS,
    users: INITIAL_USERS,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
    recognitions: INITIAL_RECOGNITIONS,
    barrierOpen: true,
  };
}

function getFormattedNow() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return {
    date: `${dd}/${mm}/${yyyy}`,
    isoDate: `${yyyy}-${mm}-${dd}`,
    time: `${hh}:${min}:${ss}`,
    full: `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`,
    shortTime: `${hh}:${min}`,
  };
}

export interface AppContextValue {
  route: RouteKey;
  navigate: (route: RouteKey) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  isAuthenticated: boolean;
  currentUserEmail: string;
  currentUserName: string;
  login: (email: string) => void;
  logout: () => void;
  vehicles: Vehicle[];
  addVehicle: (v: Omit<Vehicle, 'id' | 'createdAt'>) => void;
  updateVehicle: (id: string, patch: Partial<Omit<Vehicle, 'id'>>) => void;
  deleteVehicle: (id: string) => void;
  lookupPlate: (plate: string) => {
    status: AccessStatus;
    owner: string;
    vehicleLabel?: string;
    source: 'vehicle' | 'visitor' | 'unknown';
  };
  passages: PassageRecord[];
  logPassage: (entry: {
    plate: string;
    vehicleLabel: string;
    site: string;
    structure?: string;
    camera: string;
    direction: PassageDirection;
    status: AccessStatus;
    confidence: number;
    validatedBy?: string;
  }) => void;
  visitors: Visitor[];
  addVisitor: (v: Omit<Visitor, 'id' | 'status'>) => void;
  revokeVisitor: (id: string) => void;
  deleteVisitor: (id: string) => void;
  users: AppUser[];
  addUser: (u: Omit<AppUser, 'id'>) => void;
  toggleUserStatus: (id: string) => void;
  deleteUser: (id: string) => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  recognitions: RecognitionEntry[];
  addRecognition: (entry: RecognitionEntry) => void;
  barrierOpen: boolean;
  setBarrierOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<RouteKey>(() => {
    const hash = window.location.hash.replace('#', '') as RouteKey;
    const valid: RouteKey[] = [
      'dashboard',
      'recognition',
      'vehicles',
      'access-control',
      'history',
      'visitors',
      'stats',
      'settings',
      'users',
      'login',
    ];
    return valid.includes(hash) ? hash : 'dashboard';
  });
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '') as RouteKey;
      const valid: RouteKey[] = [
        'dashboard',
        'recognition',
        'vehicles',
        'access-control',
        'history',
        'visitors',
        'stats',
        'settings',
        'users',
        'login',
      ];
      if (valid.includes(hash)) {
        setRoute(hash);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (next: RouteKey) => {
    setRoute(next);
    window.location.hash = next === 'dashboard' ? '' : next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const matched = state.users.find((u) => u.email.toLowerCase() === normalized);
    const derivedName = matched
      ? matched.name
      : normalized
          .split('@')[0]
          .split(/[._-]/)
          .filter(Boolean)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ') || 'Sophie Martin';

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserEmail: email.trim(),
      currentUserName: derivedName,
    }));
    navigate('dashboard');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    navigate('login');
  };

  const addVehicle = (v: Omit<Vehicle, 'id' | 'createdAt'>) => {
    const now = getFormattedNow();
    const newVeh: Vehicle = {
      ...v,
      plate: v.plate.trim().toUpperCase(),
      id: `veh-${Date.now()}`,
      createdAt: now.isoDate,
    };
    setState((prev) => ({ ...prev, vehicles: [newVeh, ...prev.vehicles] }));
  };

  const updateVehicle = (id: string, patch: Partial<Omit<Vehicle, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === id
          ? {
              ...v,
              ...patch,
              plate: patch.plate ? patch.plate.trim().toUpperCase() : v.plate,
            }
          : v
      ),
    }));
  };

  const deleteVehicle = (id: string) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.filter((v) => v.id !== id),
    }));
  };

  const lookupPlate = (rawPlate: string) => {
    const norm = rawPlate.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const foundVehicle = state.vehicles.find(
      (v) => v.plate.replace(/[^A-Z0-9]/gi, '').toUpperCase() === norm
    );
    if (foundVehicle) {
      return {
        status: foundVehicle.status,
        owner: foundVehicle.department
          ? `${foundVehicle.owner} (${foundVehicle.department})`
          : foundVehicle.owner,
        vehicleLabel: `${foundVehicle.brand} ${foundVehicle.model} (${foundVehicle.color})`,
        source: 'vehicle' as const,
      };
    }

    const foundVisitor = state.visitors.find(
      (vis) =>
        vis.status === 'actif' &&
        vis.plate.replace(/[^A-Z0-9]/gi, '').toUpperCase() === norm
    );
    if (foundVisitor) {
      return {
        status: 'autorise' as const,
        owner: `${foundVisitor.fullName} (Visiteur — ${foundVisitor.department})`,
        vehicleLabel: `Visiteur — ${foundVisitor.reason}`,
        source: 'visitor' as const,
      };
    }

    return {
      status: 'refuse' as const,
      owner: 'Inconnu (Hors base)',
      source: 'unknown' as const,
    };
  };

  const addNotification = (n: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => {
    const now = getFormattedNow();
    const item: NotificationItem = {
      ...n,
      id: `notif-${Date.now()}`,
      read: false,
      timestamp: now.shortTime,
    };
    setState((prev) => ({
      ...prev,
      notifications: [item, ...prev.notifications].slice(0, 12),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const logPassage = (entry: {
    plate: string;
    vehicleLabel: string;
    site: string;
    structure?: string;
    camera: string;
    direction: PassageDirection;
    status: AccessStatus;
    confidence: number;
    validatedBy?: string;
  }) => {
    const now = getFormattedNow();
    const newRecord: PassageRecord = {
      id: `pas-${Date.now()}`,
      date: now.date,
      isoDate: now.isoDate,
      time: now.time,
      ...entry,
      plate: entry.plate.trim().toUpperCase(),
    };
    setState((prev) => {
      const nextNotifications =
        entry.status === 'refuse' && prev.settings.alertOnRefused
          ? [
              {
                id: `notif-${Date.now()}`,
                type: 'error' as const,
                title: `Accès refusé — ${entry.site}`,
                description: `Véhicule ${entry.plate.toUpperCase()} (${entry.confidence.toFixed(1).replace('.', ',')} %)`,
                read: false,
                timestamp: now.shortTime,
              },
              ...prev.notifications,
            ].slice(0, 12)
          : entry.status === 'verification'
            ? [
                {
                  id: `notif-${Date.now()}`,
                  type: 'warning' as const,
                  title: `Vérification requise — ${entry.site}`,
                  description: `Plaque ${entry.plate.toUpperCase()} (confiance ${entry.confidence.toFixed(1).replace('.', ',')} %)`,
                  read: false,
                  timestamp: now.shortTime,
                },
                ...prev.notifications,
              ].slice(0, 12)
            : prev.notifications;

      return {
        ...prev,
        passages: [newRecord, ...prev.passages],
        notifications: nextNotifications,
        barrierOpen:
          entry.status === 'autorise' && prev.settings.autoOpenAboveThreshold
            ? true
            : entry.status === 'refuse'
              ? false
              : prev.barrierOpen,
      };
    });
  };

  const addVisitor = (v: Omit<Visitor, 'id' | 'status'>) => {
    const newVisitor: Visitor = {
      ...v,
      plate: v.plate.trim().toUpperCase(),
      id: `vis-${Date.now()}`,
      status: 'actif',
    };
    setState((prev) => ({ ...prev, visitors: [newVisitor, ...prev.visitors] }));
  };

  const revokeVisitor = (id: string) => {
    setState((prev) => ({
      ...prev,
      visitors: prev.visitors.map((v) => (v.id === id ? { ...v, status: 'expire' } : v)),
    }));
  };

  const deleteVisitor = (id: string) => {
    setState((prev) => ({
      ...prev,
      visitors: prev.visitors.filter((v) => v.id !== id),
    }));
  };

  const addUser = (u: Omit<AppUser, 'id'>) => {
    const newUser: AppUser = { ...u, id: `usr-${Date.now()}` };
    setState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
  };

  const toggleUserStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id ? { ...u, status: u.status === 'actif' ? 'inactif' : 'actif' } : u
      ),
    }));
  };

  const deleteUser = (id: string) => {
    setState((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== id) }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const addRecognition = (entry: RecognitionEntry) => {
    setState((prev) => ({
      ...prev,
      recognitions: [entry, ...prev.recognitions].slice(0, 20),
    }));
  };

  const setBarrierOpen = (open: boolean) => {
    setState((prev) => ({ ...prev, barrierOpen: open }));
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        globalSearch,
        setGlobalSearch,
        isAuthenticated: state.isAuthenticated,
        currentUserEmail: state.currentUserEmail,
        currentUserName: state.currentUserName,
        login,
        logout,
        vehicles: state.vehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        lookupPlate,
        passages: state.passages,
        logPassage,
        visitors: state.visitors,
        addVisitor,
        revokeVisitor,
        deleteVisitor,
        users: state.users,
        addUser,
        toggleUserStatus,
        deleteUser,
        notifications: state.notifications,
        markAllNotificationsRead,
        addNotification,
        settings: state.settings,
        updateSettings,
        recognitions: state.recognitions,
        addRecognition,
        barrierOpen: state.barrierOpen,
        setBarrierOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
