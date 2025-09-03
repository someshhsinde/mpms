import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { User, UserRole, PermissionType } from '@/types/auth.types';
import { 
  Inmate, 
  Incident, 
  Visitor, 
  Cell, 
  Alert,
  Visit,
  IncidentStatus,
  VisitStatus,
  AlertPriority
} from '@/types/entities.types';

interface AuthSlice {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

interface InmateSlice {
  inmates: Inmate[];
  selectedInmate: Inmate | null;
  loading: boolean;
  error: string | null;
  setInmates: (inmates: Inmate[]) => void;
  addInmate: (inmate: Inmate) => void;
  updateInmate: (id: string, updates: Partial<Inmate>) => void;
  deleteInmate: (id: string) => void;
  selectInmate: (inmate: Inmate | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface IncidentSlice {
  incidents: Incident[];
  selectedIncident: Incident | null;
  activeIncidents: Incident[];
  loading: boolean;
  error: string | null;
  setIncidents: (incidents: Incident[]) => void;
  addIncident: (incident: Incident) => void;
  updateIncident: (id: string, updates: Partial<Incident>) => void;
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;
  selectIncident: (incident: Incident | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface VisitorSlice {
  visitors: Visitor[];
  visits: Visit[];
  selectedVisitor: Visitor | null;
  selectedVisit: Visit | null;
  loading: boolean;
  error: string | null;
  setVisitors: (visitors: Visitor[]) => void;
  setVisits: (visits: Visit[]) => void;
  addVisitor: (visitor: Visitor) => void;
  addVisit: (visit: Visit) => void;
  updateVisitor: (id: string, updates: Partial<Visitor>) => void;
  updateVisit: (id: string, updates: Partial<Visit>) => void;
  updateVisitStatus: (id: string, status: VisitStatus) => void;
  selectVisitor: (visitor: Visitor | null) => void;
  selectVisit: (visit: Visit | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface CellSlice {
  cells: Cell[];
  selectedCell: Cell | null;
  loading: boolean;
  error: string | null;
  setCells: (cells: Cell[]) => void;
  addCell: (cell: Cell) => void;
  updateCell: (id: string, updates: Partial<Cell>) => void;
  deleteCell: (id: string) => void;
  assignInmateToCell: (cellId: string, inmateId: string) => void;
  removeInmateFromCell: (cellId: string, inmateId: string) => void;
  selectCell: (cell: Cell | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface AlertSlice {
  alerts: Alert[];
  activeAlerts: Alert[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (id: string, updates: Partial<Alert>) => void;
  acknowledgeAlert: (id: string, userId: string) => void;
  dismissAlert: (id: string) => void;
  clearAlerts: (priority?: AlertPriority) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface UISlice {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  activeView: string;
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    timestamp: Date;
  }>;
  modals: Record<string, boolean>;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setActiveView: (view: string) => void;
  addNotification: (notification: Omit<UISlice['notifications'][0], 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
}

interface FilterSlice {
  filters: Record<string, any>;
  sorting: Record<string, { field: string; direction: 'asc' | 'desc' }>;
  pagination: Record<string, { page: number; pageSize: number; total: number }>;
  setFilter: (key: string, value: any) => void;
  clearFilter: (key: string) => void;
  clearAllFilters: () => void;
  setSorting: (key: string, field: string, direction: 'asc' | 'desc') => void;
  setPagination: (key: string, page: number, pageSize: number, total?: number) => void;
}

export interface AppStore extends 
  AuthSlice, 
  InmateSlice, 
  IncidentSlice, 
  VisitorSlice, 
  CellSlice, 
  AlertSlice, 
  UISlice, 
  FilterSlice {}

const useAppStore = create<AppStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Auth Slice
        user: null,
        token: null,
        isAuthenticated: false,
        setUser: (user) => set((state) => {
          state.user = user;
          state.isAuthenticated = !!user;
        }),
        setToken: (token) => set((state) => {
          state.token = token;
        }),
        logout: () => set((state) => {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          // Clear sensitive data
          state.inmates = [];
          state.incidents = [];
          state.visitors = [];
          state.visits = [];
          state.cells = [];
          state.alerts = [];
        }),

        // Inmate Slice
        inmates: [],
        selectedInmate: null,
        loading: false,
        error: null,
        setInmates: (inmates) => set((state) => {
          state.inmates = inmates;
        }),
        addInmate: (inmate) => set((state) => {
          state.inmates.push(inmate);
        }),
        updateInmate: (id, updates) => set((state) => {
          const index = state.inmates.findIndex(i => i.id === id);
          if (index !== -1) {
            state.inmates[index] = { ...state.inmates[index], ...updates };
          }
        }),
        deleteInmate: (id) => set((state) => {
          state.inmates = state.inmates.filter(i => i.id !== id);
        }),
        selectInmate: (inmate) => set((state) => {
          state.selectedInmate = inmate;
        }),
        setLoading: (loading) => set((state) => {
          state.loading = loading;
        }),
        setError: (error) => set((state) => {
          state.error = error;
        }),

        // Incident Slice
        incidents: [],
        selectedIncident: null,
        activeIncidents: [],
        addIncident: (incident) => set((state) => {
          state.incidents.push(incident);
          if (incident.status !== IncidentStatus.CLOSED && incident.status !== IncidentStatus.RESOLVED) {
            state.activeIncidents.push(incident);
          }
        }),
        setIncidents: (incidents) => set((state) => {
          state.incidents = incidents;
          state.activeIncidents = incidents.filter(
            i => i.status !== IncidentStatus.CLOSED && i.status !== IncidentStatus.RESOLVED
          );
        }),
        updateIncident: (id, updates) => set((state) => {
          const index = state.incidents.findIndex(i => i.id === id);
          if (index !== -1) {
            state.incidents[index] = { ...state.incidents[index], ...updates };
            
            // Update active incidents
            const activeIndex = state.activeIncidents.findIndex(i => i.id === id);
            if (activeIndex !== -1) {
              if (updates.status === IncidentStatus.CLOSED || updates.status === IncidentStatus.RESOLVED) {
                state.activeIncidents.splice(activeIndex, 1);
              } else {
                state.activeIncidents[activeIndex] = { ...state.activeIncidents[activeIndex], ...updates };
              }
            }
          }
        }),
        updateIncidentStatus: (id, status) => set((state) => {
          const index = state.incidents.findIndex(i => i.id === id);
          if (index !== -1) {
            state.incidents[index].status = status;
            
            // Update active incidents
            if (status === IncidentStatus.CLOSED || status === IncidentStatus.RESOLVED) {
              state.activeIncidents = state.activeIncidents.filter(i => i.id !== id);
            }
          }
        }),
        selectIncident: (incident) => set((state) => {
          state.selectedIncident = incident;
        }),

        // Visitor Slice
        visitors: [],
        visits: [],
        selectedVisitor: null,
        selectedVisit: null,
        setVisitors: (visitors) => set((state) => {
          state.visitors = visitors;
        }),
        setVisits: (visits) => set((state) => {
          state.visits = visits;
        }),
        addVisitor: (visitor) => set((state) => {
          state.visitors.push(visitor);
        }),
        addVisit: (visit) => set((state) => {
          state.visits.push(visit);
        }),
        updateVisitor: (id, updates) => set((state) => {
          const index = state.visitors.findIndex(v => v.id === id);
          if (index !== -1) {
            state.visitors[index] = { ...state.visitors[index], ...updates };
          }
        }),
        updateVisit: (id, updates) => set((state) => {
          const index = state.visits.findIndex(v => v.id === id);
          if (index !== -1) {
            state.visits[index] = { ...state.visits[index], ...updates };
          }
        }),
        updateVisitStatus: (id, status) => set((state) => {
          const index = state.visits.findIndex(v => v.id === id);
          if (index !== -1) {
            state.visits[index].status = status;
          }
        }),
        selectVisitor: (visitor) => set((state) => {
          state.selectedVisitor = visitor;
        }),
        selectVisit: (visit) => set((state) => {
          state.selectedVisit = visit;
        }),

        // Cell Slice
        cells: [],
        selectedCell: null,
        setCells: (cells) => set((state) => {
          state.cells = cells;
        }),
        addCell: (cell) => set((state) => {
          state.cells.push(cell);
        }),
        updateCell: (id, updates) => set((state) => {
          const index = state.cells.findIndex(c => c.id === id);
          if (index !== -1) {
            state.cells[index] = { ...state.cells[index], ...updates };
          }
        }),
        deleteCell: (id) => set((state) => {
          state.cells = state.cells.filter(c => c.id !== id);
        }),
        assignInmateToCell: (cellId, inmateId) => set((state) => {
          const cell = state.cells.find(c => c.id === cellId);
          if (cell && !cell.inmates.includes(inmateId)) {
            cell.inmates.push(inmateId);
            cell.currentOccupancy++;
          }
        }),
        removeInmateFromCell: (cellId, inmateId) => set((state) => {
          const cell = state.cells.find(c => c.id === cellId);
          if (cell) {
            cell.inmates = cell.inmates.filter(id => id !== inmateId);
            cell.currentOccupancy = Math.max(0, cell.currentOccupancy - 1);
          }
        }),
        selectCell: (cell) => set((state) => {
          state.selectedCell = cell;
        }),

        // Alert Slice
        alerts: [],
        activeAlerts: [],
        unreadCount: 0,
        setAlerts: (alerts) => set((state) => {
          state.alerts = alerts;
          state.activeAlerts = alerts.filter(a => a.isActive && !a.isAcknowledged);
          state.unreadCount = state.activeAlerts.length;
        }),
        addAlert: (alert) => set((state) => {
          state.alerts.unshift(alert);
          if (alert.isActive && !alert.isAcknowledged) {
            state.activeAlerts.unshift(alert);
            state.unreadCount++;
          }
        }),
        updateAlert: (id, updates) => set((state) => {
          const index = state.alerts.findIndex(a => a.id === id);
          if (index !== -1) {
            state.alerts[index] = { ...state.alerts[index], ...updates };
            
            // Update active alerts
            const activeIndex = state.activeAlerts.findIndex(a => a.id === id);
            if (activeIndex !== -1) {
              if (updates.isAcknowledged || updates.isActive === false) {
                state.activeAlerts.splice(activeIndex, 1);
                state.unreadCount = Math.max(0, state.unreadCount - 1);
              } else {
                state.activeAlerts[activeIndex] = { ...state.activeAlerts[activeIndex], ...updates };
              }
            }
          }
        }),
        acknowledgeAlert: (id, userId) => set((state) => {
          const alert = state.alerts.find(a => a.id === id);
          if (alert) {
            alert.isAcknowledged = true;
            alert.acknowledgedBy = userId;
            alert.acknowledgedAt = new Date();
            
            state.activeAlerts = state.activeAlerts.filter(a => a.id !== id);
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        }),
        dismissAlert: (id) => set((state) => {
          state.alerts = state.alerts.filter(a => a.id !== id);
          state.activeAlerts = state.activeAlerts.filter(a => a.id !== id);
          const wasActive = state.activeAlerts.some(a => a.id === id);
          if (wasActive) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        }),
        clearAlerts: (priority) => set((state) => {
          if (priority) {
            state.alerts = state.alerts.filter(a => a.priority !== priority);
            const removedCount = state.activeAlerts.filter(a => a.priority === priority).length;
            state.activeAlerts = state.activeAlerts.filter(a => a.priority !== priority);
            state.unreadCount = Math.max(0, state.unreadCount - removedCount);
          } else {
            state.alerts = [];
            state.activeAlerts = [];
            state.unreadCount = 0;
          }
        }),

        // UI Slice
        sidebarOpen: true,
        theme: 'system',
        activeView: 'overview',
        notifications: [],
        modals: {},
        toggleSidebar: () => set((state) => {
          state.sidebarOpen = !state.sidebarOpen;
        }),
        setSidebarOpen: (open) => set((state) => {
          state.sidebarOpen = open;
        }),
        setTheme: (theme) => set((state) => {
          state.theme = theme;
        }),
        setActiveView: (view) => set((state) => {
          state.activeView = view;
        }),
        addNotification: (notification) => set((state) => {
          const id = Math.random().toString(36).substr(2, 9);
          state.notifications.push({
            ...notification,
            id,
            timestamp: new Date(),
          });
          
          // Auto-remove after 5 seconds
          setTimeout(() => {
            get().removeNotification(id);
          }, 5000);
        }),
        removeNotification: (id) => set((state) => {
          state.notifications = state.notifications.filter(n => n.id !== id);
        }),
        clearNotifications: () => set((state) => {
          state.notifications = [];
        }),
        openModal: (modalId) => set((state) => {
          state.modals[modalId] = true;
        }),
        closeModal: (modalId) => set((state) => {
          state.modals[modalId] = false;
        }),

        // Filter Slice
        filters: {},
        sorting: {},
        pagination: {},
        setFilter: (key, value) => set((state) => {
          state.filters[key] = value;
        }),
        clearFilter: (key) => set((state) => {
          delete state.filters[key];
        }),
        clearAllFilters: () => set((state) => {
          state.filters = {};
        }),
        setSorting: (key, field, direction) => set((state) => {
          state.sorting[key] = { field, direction };
        }),
        setPagination: (key, page, pageSize, total) => set((state) => {
          state.pagination[key] = {
            page,
            pageSize,
            total: total ?? state.pagination[key]?.total ?? 0,
          };
        }),
      })),
      {
        name: 'app-store',
        partialize: (state) => ({
          user: state.user,
          token: state.token,
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
        }),
      }
    )
  )
);

export default useAppStore;
