import authService from './auth.service';

export interface ApiRequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, any>;
  timeout?: number;
  retries?: number;
  cache?: boolean;
  cacheDuration?: number; // in milliseconds
}

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
  config: ApiRequestConfig;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

interface CacheEntry {
  data: any;
  timestamp: number;
  duration: number;
}

class ApiService {
  private static instance: ApiService;
  private baseURL: string;
  private defaultTimeout: number = 30000; // 30 seconds
  private maxRetries: number = 3;
  private cache: Map<string, CacheEntry> = new Map();
  private pendingRequests: Map<string, Promise<ApiResponse>> = new Map();

  private constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'https://canhuixyxsqgsqykzwys.supabase.co';
    this.setupPeriodicCacheCleanup();
  }

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private setupPeriodicCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp > entry.duration) {
          this.cache.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }

  private getCacheKey(url: string, config?: ApiRequestConfig): string {
    const params = config?.params ? JSON.stringify(config.params) : '';
    return `${config?.method || 'GET'}:${url}:${params}`;
  }

  private getFromCache(key: string): any | null {
    const entry = this.cache.get(key);
    if (entry) {
      const now = Date.now();
      if (now - entry.timestamp <= entry.duration) {
        return entry.data;
      }
      this.cache.delete(key);
    }
    return null;
  }

  private setCache(key: string, data: any, duration: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      duration,
    });
  }

  private buildURL(endpoint: string, params?: Record<string, any>): string {
    const url = new URL(endpoint, this.baseURL);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    
    return url.toString();
  }

  private async handleRequest<T>(
    url: string,
    config: ApiRequestConfig = {},
    retryCount: number = 0
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeout = config.timeout || this.defaultTimeout;
    
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeout);

    try {
      const token = authService.getToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const fetchConfig: RequestInit = {
        method: config.method || 'GET',
        headers,
        signal: controller.signal,
      };

      if (config.body && config.method !== 'GET') {
        fetchConfig.body = JSON.stringify(config.body);
      }

      const response = await fetch(url, fetchConfig);
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        // Handle 401 Unauthorized
        if (response.status === 401 && retryCount === 0) {
          try {
            await authService.refreshAccessToken();
            return this.handleRequest<T>(url, config, retryCount + 1);
          } catch (refreshError) {
            throw this.createError('Authentication failed', response.status);
          }
        }

        throw this.createError(
          `Request failed: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();
      
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        config,
      };
    } catch (error: any) {
      clearTimeout(timeoutId);

      // Handle timeout
      if (error.name === 'AbortError') {
        throw this.createError('Request timeout', 408);
      }

      // Retry logic for network errors
      if (retryCount < (config.retries || this.maxRetries)) {
        const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.handleRequest<T>(url, config, retryCount + 1);
      }

      throw error;
    }
  }

  private createError(message: string, status?: number, details?: any): ApiError {
    return {
      message,
      status,
      details,
      code: status ? `ERR_${status}` : 'ERR_UNKNOWN',
    };
  }

  // Public methods
  public async get<T = any>(
    endpoint: string,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const url = this.buildURL(endpoint, config?.params);
    const cacheKey = this.getCacheKey(url, config);

    // Check cache
    if (config?.cache !== false) {
      const cachedData = this.getFromCache(cacheKey);
      if (cachedData) {
        return {
          data: cachedData,
          status: 200,
          statusText: 'OK (Cached)',
          headers: new Headers(),
          config: { ...config, method: 'GET' },
        };
      }
    }

    // Check for pending request
    const pendingKey = cacheKey;
    if (this.pendingRequests.has(pendingKey)) {
      return this.pendingRequests.get(pendingKey) as Promise<ApiResponse<T>>;
    }

    // Make request
    const requestPromise = this.handleRequest<T>(url, { ...config, method: 'GET' });
    this.pendingRequests.set(pendingKey, requestPromise);

    try {
      const response = await requestPromise;
      
      // Cache successful response
      if (config?.cache !== false) {
        const cacheDuration = config?.cacheDuration || 300000; // 5 minutes default
        this.setCache(cacheKey, response.data, cacheDuration);
      }
      
      return response;
    } finally {
      this.pendingRequests.delete(pendingKey);
    }
  }

  public async post<T = any>(
    endpoint: string,
    body?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const url = this.buildURL(endpoint, config?.params);
    return this.handleRequest<T>(url, { ...config, method: 'POST', body });
  }

  public async put<T = any>(
    endpoint: string,
    body?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const url = this.buildURL(endpoint, config?.params);
    return this.handleRequest<T>(url, { ...config, method: 'PUT', body });
  }

  public async patch<T = any>(
    endpoint: string,
    body?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const url = this.buildURL(endpoint, config?.params);
    return this.handleRequest<T>(url, { ...config, method: 'PATCH', body });
  }

  public async delete<T = any>(
    endpoint: string,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const url = this.buildURL(endpoint, config?.params);
    return this.handleRequest<T>(url, { ...config, method: 'DELETE' });
  }

  // Batch request support
  public async batch<T = any>(
    requests: Array<{
      endpoint: string;
      method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
      body?: any;
      config?: ApiRequestConfig;
    }>
  ): Promise<ApiResponse<T>[]> {
    const promises = requests.map(req => {
      const method = req.method || 'GET';
      switch (method) {
        case 'GET':
          return this.get(req.endpoint, req.config);
        case 'POST':
          return this.post(req.endpoint, req.body, req.config);
        case 'PUT':
          return this.put(req.endpoint, req.body, req.config);
        case 'PATCH':
          return this.patch(req.endpoint, req.body, req.config);
        case 'DELETE':
          return this.delete(req.endpoint, req.config);
        default:
          return Promise.reject(this.createError(`Invalid method: ${method}`));
      }
    });

    return Promise.all(promises);
  }

  // File upload support
  public async uploadFile(
    endpoint: string,
    file: File,
    additionalData?: Record<string, any>,
    config?: ApiRequestConfig
  ): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    const url = this.buildURL(endpoint, config?.params);
    const controller = new AbortController();
    const timeout = config?.timeout || this.defaultTimeout * 2; // Double timeout for file uploads
    
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeout);

    try {
      const token = authService.getToken();
      const headers: HeadersInit = {
        ...config?.headers,
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw this.createError(
          `Upload failed: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();
      
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        config: { ...config, method: 'POST' },
      };
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw this.createError('Upload timeout', 408);
      }
      
      throw error;
    }
  }

  // Clear cache
  public clearCache(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Set base URL
  public setBaseURL(url: string): void {
    this.baseURL = url;
  }

  // Get base URL
  public getBaseURL(): string {
    return this.baseURL;
  }
}

export default ApiService.getInstance();
