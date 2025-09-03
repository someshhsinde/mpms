/**
 * Test Utilities
 * Helper functions for testing React components
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';

// Create a custom render function that includes providers
const AllTheProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
        staleTime: 0,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Mock data generators
export const mockUser = {
  id: 'user-123',
  username: 'testuser',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  role: 'admin',
  avatar: '/avatar.jpg',
};

export const mockIncident = {
  id: 'incident-123',
  title: 'Test Incident',
  description: 'Test description',
  type: 'security',
  priority: 'high',
  status: 'open',
  location: 'Test Location',
  reportedBy: 'Test User',
  assignedTo: 'Test Officer',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const mockAlert = {
  id: 'alert-123',
  title: 'Test Alert',
  message: 'Test alert message',
  type: 'warning' as const,
  priority: 'high' as const,
  source: 'system',
  acknowledged: false,
  timestamp: new Date().toISOString(),
};

export const mockCamera = {
  id: 'camera-123',
  name: 'Camera 1',
  location: 'Main Entrance',
  status: 'online' as const,
  type: 'ptz',
  resolution: '1080p',
  isRecording: true,
  streamUrl: 'rtsp://mock-stream',
};

// Helper to create mock WebSocket
export const createMockWebSocket = () => {
  const mockWs = {
    send: vi.fn(),
    close: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    readyState: WebSocket.OPEN,
    url: 'ws://localhost:3000',
    onopen: null as any,
    onclose: null as any,
    onerror: null as any,
    onmessage: null as any,
  };

  return mockWs;
};

// Helper to wait for async updates
export const waitForAsync = () => new Promise((resolve) => setTimeout(resolve, 0));

// Helper to mock API responses
export const mockApiResponse = <T>(data: T, delay = 0) => {
  return vi.fn().mockImplementation(() =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data, status: 'success' });
      }, delay);
    })
  );
};

// Helper to mock API error
export const mockApiError = (message: string, status = 500, delay = 0) => {
  return vi.fn().mockImplementation(() =>
    new Promise((_, reject) => {
      setTimeout(() => {
        reject({
          message,
          status,
          code: `ERR_${status}`,
        });
      }, delay);
    })
  );
};

// Helper to create mock store
export const createMockStore = (initialState = {}) => {
  const state = { ...initialState };
  
  return {
    getState: vi.fn(() => state),
    setState: vi.fn((newState) => Object.assign(state, newState)),
    subscribe: vi.fn(),
    destroy: vi.fn(),
  };
};

// Helper to test hook
export const renderHook = <T>(hook: () => T) => {
  let result: T;
  
  const TestComponent = () => {
    result = hook();
    return null;
  };
  
  render(<TestComponent />);
  
  return {
    get current() {
      return result!;
    },
  };
};

// Helper to simulate file upload
export const createMockFile = (
  name = 'test.pdf',
  size = 1024,
  type = 'application/pdf'
) => {
  const file = new File(['test'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

// Helper for testing async actions
export const testAsyncAction = async (
  action: () => Promise<any>,
  expectedResult: any,
  expectedError?: any
) => {
  if (expectedError) {
    await expect(action()).rejects.toThrow(expectedError);
  } else {
    const result = await action();
    expect(result).toEqual(expectedResult);
  }
};

// Helper for testing form submission
export const fillAndSubmitForm = async (
  getByLabelText: any,
  getByRole: any,
  formData: Record<string, string>,
  submitButtonText = 'Submit'
) => {
  for (const [label, value] of Object.entries(formData)) {
    const input = getByLabelText(label);
    await userEvent.type(input, value);
  }
  
  const submitButton = getByRole('button', { name: submitButtonText });
  await userEvent.click(submitButton);
};

// Import userEvent for convenience
import userEvent from '@testing-library/user-event';
export { userEvent };
