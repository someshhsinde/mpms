/**
 * Global State Management Store
 * Zustand store for application-wide state management
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { 
  User, Inmate, Incident, Alert, Camera, 
  Cell, Staff, Visitor, SystemHealth 
} from '@/types';

// App State Interface
interface AppState {
  // User & Auth
  user: User | null;
  isAuthenticated: boolean;
  permissions: string[];

  // UI State
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  notificationsEnabled: boolean;
  language: string;

  // Alerts & Notifications
  alerts: Alert[];
  unreadNotifications: number;
  activeEmergencies: string[];

  // Real-time Data
  systemHealth: SystemHealth | null;
  connectedUsers: number;
  activeCameras: Camera[];
  
  // Selected Items
  selectedInmate: Inmate | null;
  selectedIncident: Incident | null;
  selectedCell: Cell | null;
  selectedStaff: Staff | null;

  // Search & Filters
  globalSearchTerm: string;
  activeFilters: Record<string, any>;

  // Actions
  setUser: (user: User | null) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setLanguage: (language: string) => void;
  
  addAlert: (alert: Alert) => void;
  removeAlert: (alertId: string) => void;
  clearAlerts: () => void;
  
  setSystemHealth: (health: SystemHealth) => void;
  updateConnectedUsers: (count: number) => void;
  
  setSelectedInmate: (inmate: Inmate | null) => void;
  setSelectedIncident: (incident: Incident | null) => void;
  setSelectedCell: (cell: Cell | null) => void;
  setSelectedStaff: (staff: Staff | null) => void;
  
  setGlobalSearchTerm: (term: string) => void;
  setActiveFilters: (filters: Record<string, any>) => void;
  
  resetState: () => void;
}

// Initial State
const initialState = {
  user: null,
  isAuthenticated: false,
  permissions: [],
  theme: 'system' as const,
  sidebarCollapsed: false,
  notificationsEnabled: true,
  language: 'en',
  alerts: [],
  unreadNotifications: 0,
  activeEmergencies: [],
  systemHealth: null,
  connectedUsers: 0,
  activeCameras: [],
  selectedInmate: null,
  selectedIncident: null,
  selectedCell: null,
  selectedStaff: null,
  globalSearchTerm: '',
  activeFilters: {},
};

// Create Store
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      immer((set) => ({
        ...initialState,

        // User & Auth Actions
        setUser: (user) =>
          set((state) => {
            state.user = user;
            state.isAuthenticated = !!user;
            state.permissions = user?.permissions || [];
          }),

        // UI Actions
        setTheme: (theme) =>
          set((state) => {
            state.theme = theme;
          }),

        toggleSidebar: () =>
          set((state) => {
            state.sidebarCollapsed = !state.sidebarCollapsed;
          }),

        setNotificationsEnabled: (enabled) =>
          set((state) => {
            state.notificationsEnabled = enabled;
          }),

        setLanguage: (language) =>
          set((state) => {
            state.language = language;
          }),

        // Alert Actions
        addAlert: (alert) =>
          set((state) => {
            state.alerts.unshift(alert);
            if (state.alerts.length > 50) {
              state.alerts = state.alerts.slice(0, 50);
            }
            state.unreadNotifications++;
          }),

        removeAlert: (alertId) =>
          set((state) => {
            state.alerts = state.alerts.filter((a) => a.id !== alertId);
          }),

        clearAlerts: () =>
          set((state) => {
            state.alerts = [];
            state.unreadNotifications = 0;
          }),

        // System Actions
        setSystemHealth: (health) =>
          set((state) => {
            state.systemHealth = health;
          }),

        updateConnectedUsers: (count) =>
          set((state) => {
            state.connectedUsers = count;
          }),

        // Selection Actions
        setSelectedInmate: (inmate) =>
          set((state) => {
            state.selectedInmate = inmate;
          }),

        setSelectedIncident: (incident) =>
          set((state) => {
            state.selectedIncident = incident;
          }),

        setSelectedCell: (cell) =>
          set((state) => {
            state.selectedCell = cell;
          }),

        setSelectedStaff: (staff) =>
          set((state) => {
            state.selectedStaff = staff;
          }),

        // Search & Filter Actions
        setGlobalSearchTerm: (term) =>
          set((state) => {
            state.globalSearchTerm = term;
          }),

        setActiveFilters: (filters) =>
          set((state) => {
            state.activeFilters = filters;
          }),

        // Reset Action
        resetState: () => set(() => initialState),
      })),
      {
        name: 'app-store',
        partialize: (state) => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
          notificationsEnabled: state.notificationsEnabled,
          language: state.language,
        }),
      }
    )
  )
);

// Selectors
export const useUser = () => useAppStore((state) => state.user);
export const useIsAuthenticated = () => useAppStore((state) => state.isAuthenticated);
export const usePermissions = () => useAppStore((state) => state.permissions);
export const useTheme = () => useAppStore((state) => state.theme);
export const useSidebarCollapsed = () => useAppStore((state) => state.sidebarCollapsed);
export const useAlerts = () => useAppStore((state) => state.alerts);
export const useSystemHealth = () => useAppStore((state) => state.systemHealth);
export const useGlobalSearch = () => useAppStore((state) => state.globalSearchTerm);

// Permission Check Helper
export const useHasPermission = (permission: string | string[]) => {
  const permissions = usePermissions();
  const permissionsArray = Array.isArray(permission) ? permission : [permission];
  return permissionsArray.some((p) => permissions.includes(p));
};

// Alert Management Store
interface AlertStore {
  criticalAlerts: Alert[];
  highPriorityAlerts: Alert[];
  mediumPriorityAlerts: Alert[];
  lowPriorityAlerts: Alert[];
  
  addCriticalAlert: (alert: Alert) => void;
  addHighPriorityAlert: (alert: Alert) => void;
  addMediumPriorityAlert: (alert: Alert) => void;
  addLowPriorityAlert: (alert: Alert) => void;
  
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  clearAllAlerts: () => void;
}

export const useAlertStore = create<AlertStore>()(
  devtools(
    immer((set) => ({
      criticalAlerts: [],
      highPriorityAlerts: [],
      mediumPriorityAlerts: [],
      lowPriorityAlerts: [],

      addCriticalAlert: (alert) =>
        set((state) => {
          state.criticalAlerts.unshift(alert);
          if (state.criticalAlerts.length > 20) {
            state.criticalAlerts = state.criticalAlerts.slice(0, 20);
          }
        }),

      addHighPriorityAlert: (alert) =>
        set((state) => {
          state.highPriorityAlerts.unshift(alert);
          if (state.highPriorityAlerts.length > 30) {
            state.highPriorityAlerts = state.highPriorityAlerts.slice(0, 30);
          }
        }),

      addMediumPriorityAlert: (alert) =>
        set((state) => {
          state.mediumPriorityAlerts.unshift(alert);
          if (state.mediumPriorityAlerts.length > 40) {
            state.mediumPriorityAlerts = state.mediumPriorityAlerts.slice(0, 40);
          }
        }),

      addLowPriorityAlert: (alert) =>
        set((state) => {
          state.lowPriorityAlerts.unshift(alert);
          if (state.lowPriorityAlerts.length > 50) {
            state.lowPriorityAlerts = state.lowPriorityAlerts.slice(0, 50);
          }
        }),

      acknowledgeAlert: (alertId) =>
        set((state) => {
          const updateStatus = (alerts: Alert[]) =>
            alerts.map((a) =>
              a.id === alertId ? { ...a, status: 'acknowledged' as const } : a
            );

          state.criticalAlerts = updateStatus(state.criticalAlerts);
          state.highPriorityAlerts = updateStatus(state.highPriorityAlerts);
          state.mediumPriorityAlerts = updateStatus(state.mediumPriorityAlerts);
          state.lowPriorityAlerts = updateStatus(state.lowPriorityAlerts);
        }),

      resolveAlert: (alertId) =>
        set((state) => {
          const removeAlert = (alerts: Alert[]) =>
            alerts.filter((a) => a.id !== alertId);

          state.criticalAlerts = removeAlert(state.criticalAlerts);
          state.highPriorityAlerts = removeAlert(state.highPriorityAlerts);
          state.mediumPriorityAlerts = removeAlert(state.mediumPriorityAlerts);
          state.lowPriorityAlerts = removeAlert(state.lowPriorityAlerts);
        }),

      clearAllAlerts: () =>
        set((state) => {
          state.criticalAlerts = [];
          state.highPriorityAlerts = [];
          state.mediumPriorityAlerts = [];
          state.lowPriorityAlerts = [];
        }),
    }))
  )
);

// Emergency Management Store
interface EmergencyStore {
  activeProtocol: string | null;
  lockdownZones: string[];
  evacuationZones: string[];
  emergencyContacts: any[];
  isEmergencyMode: boolean;
  
  activateProtocol: (protocol: string) => void;
  deactivateProtocol: () => void;
  setLockdownZones: (zones: string[]) => void;
  setEvacuationZones: (zones: string[]) => void;
  toggleEmergencyMode: () => void;
}

export const useEmergencyStore = create<EmergencyStore>()(
  devtools(
    immer((set) => ({
      activeProtocol: null,
      lockdownZones: [],
      evacuationZones: [],
      emergencyContacts: [],
      isEmergencyMode: false,

      activateProtocol: (protocol) =>
        set((state) => {
          state.activeProtocol = protocol;
          state.isEmergencyMode = true;
        }),

      deactivateProtocol: () =>
        set((state) => {
          state.activeProtocol = null;
          state.isEmergencyMode = false;
          state.lockdownZones = [];
          state.evacuationZones = [];
        }),

      setLockdownZones: (zones) =>
        set((state) => {
          state.lockdownZones = zones;
        }),

      setEvacuationZones: (zones) =>
        set((state) => {
          state.evacuationZones = zones;
        }),

      toggleEmergencyMode: () =>
        set((state) => {
          state.isEmergencyMode = !state.isEmergencyMode;
        }),
    }))
  )
);

// Cache Store for API Data
interface CacheStore {
  inmates: Map<string, Inmate>;
  incidents: Map<string, Incident>;
  staff: Map<string, Staff>;
  visitors: Map<string, Visitor>;
  cells: Map<string, Cell>;
  lastFetch: Map<string, number>;
  
  setInmate: (inmate: Inmate) => void;
  setIncident: (incident: Incident) => void;
  setStaff: (staff: Staff) => void;
  setVisitor: (visitor: Visitor) => void;
  setCell: (cell: Cell) => void;
  
  getInmate: (id: string) => Inmate | undefined;
  getIncident: (id: string) => Incident | undefined;
  getStaff: (id: string) => Staff | undefined;
  getVisitor: (id: string) => Visitor | undefined;
  getCell: (id: string) => Cell | undefined;
  
  clearCache: () => void;
  isStale: (key: string, maxAge?: number) => boolean;
}

export const useCacheStore = create<CacheStore>()(
  devtools((set, get) => ({
    inmates: new Map(),
    incidents: new Map(),
    staff: new Map(),
    visitors: new Map(),
    cells: new Map(),
    lastFetch: new Map(),

    setInmate: (inmate) =>
      set((state) => {
        state.inmates.set(inmate.id, inmate);
        state.lastFetch.set(`inmate-${inmate.id}`, Date.now());
        return state;
      }),

    setIncident: (incident) =>
      set((state) => {
        state.incidents.set(incident.id, incident);
        state.lastFetch.set(`incident-${incident.id}`, Date.now());
        return state;
      }),

    setStaff: (staff) =>
      set((state) => {
        state.staff.set(staff.id, staff);
        state.lastFetch.set(`staff-${staff.id}`, Date.now());
        return state;
      }),

    setVisitor: (visitor) =>
      set((state) => {
        state.visitors.set(visitor.id, visitor);
        state.lastFetch.set(`visitor-${visitor.id}`, Date.now());
        return state;
      }),

    setCell: (cell) =>
      set((state) => {
        state.cells.set(cell.id, cell);
        state.lastFetch.set(`cell-${cell.id}`, Date.now());
        return state;
      }),

    getInmate: (id) => get().inmates.get(id),
    getIncident: (id) => get().incidents.get(id),
    getStaff: (id) => get().staff.get(id),
    getVisitor: (id) => get().visitors.get(id),
    getCell: (id) => get().cells.get(id),

    clearCache: () =>
      set(() => ({
        inmates: new Map(),
        incidents: new Map(),
        staff: new Map(),
        visitors: new Map(),
        cells: new Map(),
        lastFetch: new Map(),
      })),

    isStale: (key, maxAge = 5 * 60 * 1000) => {
      const lastFetch = get().lastFetch.get(key);
      if (!lastFetch) return true;
      return Date.now() - lastFetch > maxAge;
    },
  }))
);

export default useAppStore;
