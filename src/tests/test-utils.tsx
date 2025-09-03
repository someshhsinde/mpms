/**
 * Testing Utilities
 * Custom render and test helper functions
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from 'next-themes';
import userEvent from '@testing-library/user-event';

// Create a custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialRoute?: string;
  user?: any;
  queryClient?: QueryClient;
}

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

const AllTheProviders = ({ children, queryClient }: { children: React.ReactNode; queryClient?: QueryClient }) => {
  const testQueryClient = queryClient || createTestQueryClient();

  return (
    <QueryClientProvider client={testQueryClient}>
      <BrowserRouter>
        <ThemeProvider attribute="class" defaultTheme="light">
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export const customRender = (
  ui: ReactElement,
  options?: CustomRenderOptions
) => {
  const { initialRoute = '/', queryClient, ...renderOptions } = options || {};

  if (initialRoute !== '/') {
    window.history.pushState({}, 'Test page', initialRoute);
  }

  return {
    user: userEvent.setup(),
    ...render(ui, {
      wrapper: ({ children }) => (
        <AllTheProviders queryClient={queryClient}>{children}</AllTheProviders>
      ),
      ...renderOptions,
    }),
  };
};

// Mock data generators
export const mockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@prison.gov',
  name: 'Test User',
  role: 'admin',
  permissions: ['view_all', 'manage_system'],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockInmate = (overrides = {}) => ({
  id: '1',
  prisonerId: 'P12345',
  firstName: 'John',
  lastName: 'Doe',
  dateOfBirth: new Date('1990-01-01'),
  gender: 'male',
  status: 'active',
  classification: 'medium',
  admissionDate: new Date(),
  charges: [],
  ...overrides,
});

export const mockIncident = (overrides = {}) => ({
  id: '1',
  type: 'fight',
  severity: 'medium',
  date: new Date(),
  location: 'Cell Block A',
  description: 'Test incident',
  involvedParties: ['inmate1'],
  reportedBy: 'officer1',
  status: 'reported',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockAlert = (overrides = {}) => ({
  id: '1',
  type: 'security',
  priority: 'high',
  title: 'Security Alert',
  description: 'Test alert',
  source: 'system',
  timestamp: new Date(),
  status: 'active',
  ...overrides,
});

// Wait utilities
export const waitForLoadingToFinish = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

// Local storage mock
export const mockLocalStorage = () => {
  const store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((key) => delete store[key]);
    },
  };
};

// Session storage mock
export const mockSessionStorage = () => {
  const store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((key) => delete store[key]);
    },
  };
};

// API mock utilities
export const mockApiResponse = <T>(data: T, delay = 0): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), delay));

export const mockApiError = (message: string, delay = 0): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), delay));

// WebSocket mock
export class MockWebSocket {
  url: string;
  readyState: number;
  onopen: ((event: Event) => void) | null;
  onclose: ((event: CloseEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onmessage: ((event: MessageEvent) => void) | null;

  constructor(url: string) {
    this.url = url;
    this.readyState = WebSocket.CONNECTING;
    this.onopen = null;
    this.onclose = null;
    this.onerror = null;
    this.onmessage = null;

    setTimeout(() => {
      this.readyState = WebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 0);
  }

  send(data: string | ArrayBuffer | Blob) {
    if (this.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not open');
    }
    // Mock sending data
    console.log('MockWebSocket send:', data);
  }

  close(code?: number, reason?: string) {
    this.readyState = WebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(new CloseEvent('close', { code, reason }));
    }
  }

  mockReceiveMessage(data: any) {
    if (this.onmessage) {
      this.onmessage(new MessageEvent('message', { data: JSON.stringify(data) }));
    }
  }
}

// Performance observer mock
export const mockPerformanceObserver = () => {
  const entries: PerformanceEntry[] = [];

  return {
    observe: jest.fn(),
    disconnect: jest.fn(),
    takeRecords: jest.fn(() => entries),
    addEntry: (entry: PerformanceEntry) => entries.push(entry),
  };
};

// Intersection observer mock
export const mockIntersectionObserver = () => {
  return class {
    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = jest.fn();
  };
};

// ResizeObserver mock
export const mockResizeObserver = () => {
  return class {
    observe = jest.fn();
    unobserve = jest.fn();
    disconnect = jest.fn();
  };
};

// Media query mock
export const mockMatchMedia = (matches: boolean = false) => {
  return (query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  });
};

// File mock
export const createMockFile = (
  name: string,
  size: number,
  type: string
): File => {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

// Export all utilities
export * from '@testing-library/react';
export { userEvent };
export default customRender;
