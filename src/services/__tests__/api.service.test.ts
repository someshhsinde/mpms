/**
 * API Service Unit Tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import apiService from '../api.service';
import authService from '../auth.service';

// Mock auth service
vi.mock('../auth.service', () => ({
  default: {
    getToken: vi.fn(),
    refreshAccessToken: vi.fn(),
  }
}));

describe('ApiService', () => {
  beforeEach(() => {
    // Reset fetch mock
    global.fetch = vi.fn();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GET requests', () => {
    it('should make a GET request with correct URL', async () => {
      const mockResponse = { data: { test: 'data' } };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => mockResponse,
        headers: new Headers(),
      });

      const result = await apiService.get('/test-endpoint');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/test-endpoint'),
        expect.objectContaining({
          method: 'GET',
        })
      );
      expect(result.data).toEqual(mockResponse);
    });

    it('should include query parameters', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: {} }),
        headers: new Headers(),
      });

      await apiService.get('/test', {
        params: { page: 1, limit: 10 }
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('page=1&limit=10'),
        expect.any(Object)
      );
    });

    it('should use cache when available', async () => {
      const mockData = { test: 'cached' };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => mockData,
        headers: new Headers(),
      });

      // First call - should fetch
      const result1 = await apiService.get('/cached', { cache: true });
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Second call - should use cache
      const result2 = await apiService.get('/cached', { cache: true });
      expect(global.fetch).toHaveBeenCalledTimes(1); // Still 1
      expect(result2.statusText).toContain('Cached');
    });
  });

  describe('POST requests', () => {
    it('should make a POST request with body', async () => {
      const requestBody = { name: 'Test', value: 123 };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 201,
        statusText: 'Created',
        json: async () => ({ data: requestBody }),
        headers: new Headers(),
      });

      await apiService.post('/test', requestBody);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(requestBody),
        })
      );
    });
  });

  describe('PUT requests', () => {
    it('should make a PUT request', async () => {
      const updateData = { id: 1, name: 'Updated' };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: updateData }),
        headers: new Headers(),
      });

      const result = await apiService.put('/test/1', updateData);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
      );
      expect(result.data).toEqual({ data: updateData });
    });
  });

  describe('DELETE requests', () => {
    it('should make a DELETE request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 204,
        statusText: 'No Content',
        json: async () => ({}),
        headers: new Headers(),
      });

      await apiService.delete('/test/1');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('Authentication', () => {
    it('should include auth token in headers', async () => {
      const mockToken = 'test-token-123';
      (authService.getToken as any).mockReturnValue(mockToken);
      
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: {} }),
        headers: new Headers(),
      });

      await apiService.get('/protected');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should retry with refresh token on 401', async () => {
      (authService.getToken as any).mockReturnValue('expired-token');
      (authService.refreshAccessToken as any).mockResolvedValue('new-token');

      // First call returns 401
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      });

      // Second call (after refresh) succeeds
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: {} }),
        headers: new Headers(),
      });

      await apiService.get('/protected');

      expect(authService.refreshAccessToken).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Error handling', () => {
    it('should handle network errors', async () => {
      (global.fetch as any).mockRejectedValue(new Error('Network error'));

      await expect(apiService.get('/test')).rejects.toThrow('Network error');
    });

    it('should handle timeout', async () => {
      // Create a delayed response
      (global.fetch as any).mockImplementation(() =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              status: 200,
              json: async () => ({ data: {} }),
            });
          }, 100);
        })
      );

      // Use very short timeout
      await expect(
        apiService.get('/test', { timeout: 1 })
      ).rejects.toThrow();
    });

    it('should retry on failure', async () => {
      let callCount = 0;
      (global.fetch as any).mockImplementation(() => {
        callCount++;
        if (callCount < 3) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          json: async () => ({ data: 'success' }),
          headers: new Headers(),
        });
      });

      const result = await apiService.get('/test', { retries: 3 });

      expect(callCount).toBe(3);
      expect(result.data).toEqual({ data: 'success' });
    });
  });

  describe('Batch requests', () => {
    it('should execute batch requests', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: {} }),
        headers: new Headers(),
      });

      const requests = [
        { endpoint: '/test1', method: 'GET' as const },
        { endpoint: '/test2', method: 'POST' as const, body: { test: 'data' } },
        { endpoint: '/test3', method: 'DELETE' as const },
      ];

      const results = await apiService.batch(requests);

      expect(results).toHaveLength(3);
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });
  });

  describe('File upload', () => {
    it('should upload file with FormData', async () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const additionalData = { description: 'Test file' };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: { fileId: '123' } }),
        headers: new Headers(),
      });

      await apiService.uploadFile('/upload', file, additionalData);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        })
      );
    });
  });

  describe('Cache management', () => {
    it('should clear specific cache pattern', async () => {
      // Populate cache
      (global.fetch as any).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => ({ data: {} }),
        headers: new Headers(),
      });

      await apiService.get('/users/1', { cache: true });
      await apiService.get('/posts/1', { cache: true });

      // Clear users cache
      apiService.clearCache('/users');

      // Users should be fetched again, posts should use cache
      await apiService.get('/users/1', { cache: true });
      await apiService.get('/posts/1', { cache: true });

      // 3 total calls (2 initial + 1 after clear)
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('should clear all cache', () => {
      apiService.clearCache();
      // Just verify it doesn't throw
      expect(true).toBe(true);
    });
  });
});
