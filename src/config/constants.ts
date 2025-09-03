// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY: '/api/auth/verify',
    RESET_PASSWORD: '/api/auth/reset-password',
  },
  USERS: {
    BASE: '/api/users',
    PROFILE: '/api/users/profile',
    PREFERENCES: '/api/users/preferences',
  },
  INCIDENTS: {
    BASE: '/api/incidents',
    STATS: '/api/incidents/stats',
    EXPORT: '/api/incidents/export',
  },
  INMATES: {
    BASE: '/api/inmates',
    MOVEMENTS: '/api/inmates/movements',
    MEDICAL: '/api/inmates/medical',
  },
  VISITORS: {
    BASE: '/api/visitors',
    VISITS: '/api/visits',
    BLACKLIST: '/api/visitors/blacklist',
  },
  CELLS: {
    BASE: '/api/cells',
    OCCUPANCY: '/api/cells/occupancy',
    MAINTENANCE: '/api/cells/maintenance',
  },
  SURVEILLANCE: {
    CAMERAS: '/api/surveillance/cameras',
    RECORDINGS: '/api/surveillance/recordings',
    ALERTS: '/api/surveillance/alerts',
  },
  REPORTS: {
    BASE: '/api/reports',
    GENERATE: '/api/reports/generate',
    SCHEDULE: '/api/reports/schedule',
    TEMPLATES: '/api/reports/templates',
  },
  NOTIFICATIONS: {
    BASE: '/api/notifications',
    STREAM: '/api/notifications/stream',
    PREFERENCES: '/api/notifications/preferences',
  },
};

// Date/Time Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  INPUT: 'yyyy-MM-dd',
  API: "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
  TIME_ONLY: 'HH:mm',
  FULL: 'EEEE, MMMM do, yyyy h:mm a',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 25,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  MAX_PAGE_SIZE: 100,
};

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm', 'video/ogg'],
};

// Validation Rules
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL: true,
  },
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    PATTERN: /^[a-zA-Z0-9_]+$/,
  },
  PHONE: {
    PATTERN: /^\+?[1-9]\d{1,14}$/,
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
};

// Status Colors
export const STATUS_COLORS = {
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#3b82f6',
  NEUTRAL: '#6b7280',
};

// Chart Colors
export const CHART_COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#06b6d4', // cyan
  '#84cc16', // lime
];

// Time Constants
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
};

// Session
export const SESSION = {
  TIMEOUT: 60 * 60 * 1000, // 1 hour
  WARNING_TIME: 5 * 60 * 1000, // 5 minutes before timeout
  REFRESH_INTERVAL: 15 * 60 * 1000, // 15 minutes
};

// WebSocket Events
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  INCIDENT_CREATED: 'incident:created',
  INCIDENT_UPDATED: 'incident:updated',
  ALERT_NEW: 'alert:new',
  ALERT_ACKNOWLEDGED: 'alert:acknowledged',
  VISITOR_ARRIVED: 'visitor:arrived',
  VISITOR_DEPARTED: 'visitor:departed',
  INMATE_MOVED: 'inmate:moved',
  SYSTEM_NOTIFICATION: 'system:notification',
};

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: [40.7128, -74.0060], // New York
  DEFAULT_ZOOM: 12,
  MIN_ZOOM: 5,
  MAX_ZOOM: 20,
};

// Animation Durations
export const ANIMATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Breakpoints (matching Tailwind)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};

// Default Messages
export const MESSAGES = {
  ERROR: {
    GENERIC: 'An error occurred. Please try again.',
    NETWORK: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    NOT_FOUND: 'The requested resource was not found.',
    VALIDATION: 'Please check your input and try again.',
    SERVER: 'Server error. Please try again later.',
  },
  SUCCESS: {
    SAVED: 'Changes saved successfully.',
    DELETED: 'Item deleted successfully.',
    CREATED: 'Item created successfully.',
    UPDATED: 'Item updated successfully.',
    SENT: 'Message sent successfully.',
  },
  INFO: {
    LOADING: 'Loading...',
    SAVING: 'Saving...',
    PROCESSING: 'Processing...',
    NO_DATA: 'No data available.',
    NO_RESULTS: 'No results found.',
  },
  CONFIRM: {
    DELETE: 'Are you sure you want to delete this item?',
    LOGOUT: 'Are you sure you want to logout?',
    UNSAVED: 'You have unsaved changes. Are you sure you want to leave?',
  },
};

// Regular Expressions
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  NUMERIC: /^\d+$/,
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
};
