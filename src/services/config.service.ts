export enum Environment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
  TEST = 'test'
}

export enum FeatureFlagType {
  BOOLEAN = 'boolean',
  STRING = 'string',
  NUMBER = 'number',
  JSON = 'json',
  PERCENTAGE = 'percentage'
}

export interface FeatureFlag {
  id: string;
  name: string;
  description?: string;
  type: FeatureFlagType;
  value: any;
  enabled: boolean;
  environments: Environment[];
  rules?: FeatureRule[];
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FeatureRule {
  id: string;
  type: 'user' | 'role' | 'percentage' | 'time' | 'custom';
  condition: string;
  value: any;
  priority: number;
}

export interface ConfigValue {
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
  encrypted?: boolean;
  environment?: Environment;
  category?: string;
  validations?: ConfigValidation[];
}

export interface ConfigValidation {
  type: 'required' | 'min' | 'max' | 'regex' | 'enum' | 'custom';
  value?: any;
  message: string;
  validator?: (value: any) => boolean;
}

export interface ConfigCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  order: number;
  configs: ConfigValue[];
}

export interface ConfigSchema {
  version: string;
  categories: ConfigCategory[];
  validations: Record<string, ConfigValidation[]>;
  dependencies: Record<string, string[]>;
}

class ConfigService {
  private static instance: ConfigService;
  private configs: Map<string, ConfigValue> = new Map();
  private featureFlags: Map<string, FeatureFlag> = new Map();
  private environment: Environment;
  private schema: ConfigSchema | null = null;
  private listeners: Map<string, Set<(value: any) => void>> = new Map();
  private cache: Map<string, { value: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 300000; // 5 minutes

  private constructor() {
    this.environment = this.detectEnvironment();
    this.loadConfigurations();
    this.loadFeatureFlags();
    this.startConfigSync();
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  // Environment Detection
  private detectEnvironment(): Environment {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return Environment.DEVELOPMENT;
      } else if (hostname.includes('staging')) {
        return Environment.STAGING;
      } else if (hostname.includes('test')) {
        return Environment.TEST;
      }
    }

    // Check environment variables
    const env = import.meta.env.VITE_ENVIRONMENT || process.env.NODE_ENV;
    
    switch (env) {
      case 'development':
        return Environment.DEVELOPMENT;
      case 'staging':
        return Environment.STAGING;
      case 'production':
        return Environment.PRODUCTION;
      case 'test':
        return Environment.TEST;
      default:
        return Environment.DEVELOPMENT;
    }
  }

  // Configuration Loading
  private async loadConfigurations(): Promise<void> {
    try {
      // Load from environment variables
      this.loadEnvironmentVariables();

      // Load from API
      const response = await fetch('/api/config', {
        headers: {
          'X-Environment': this.environment
        }
      });

      if (response.ok) {
        const configs = await response.json();
        configs.forEach((config: ConfigValue) => {
          if (!config.environment || config.environment === this.environment) {
            this.configs.set(config.key, config);
          }
        });
      }

      // Load schema
      await this.loadSchema();
    } catch (error) {
      console.error('Failed to load configurations:', error);
      // Fall back to default configurations
      this.loadDefaultConfigs();
    }
  }

  private loadEnvironmentVariables(): void {
    // Load Vite environment variables
    Object.entries(import.meta.env).forEach(([key, value]) => {
      if (key.startsWith('VITE_')) {
        const configKey = key.replace('VITE_', '').toLowerCase();
        this.configs.set(configKey, {
          key: configKey,
          value,
          type: this.detectType(value),
          environment: this.environment
        });
      }
    });
  }

  private loadDefaultConfigs(): void {
    const defaults: ConfigValue[] = [
      {
        key: 'api_url',
        value: 'https://canhuixyxsqgsqykzwys.supabase.co',
        type: 'string',
        category: 'api'
      },
      {
        key: 'max_upload_size',
        value: 10485760, // 10MB
        type: 'number',
        category: 'limits'
      },
      {
        key: 'session_timeout',
        value: 3600000, // 1 hour
        type: 'number',
        category: 'security'
      },
      {
        key: 'enable_2fa',
        value: true,
        type: 'boolean',
        category: 'security'
      },
      {
        key: 'log_level',
        value: this.environment === Environment.PRODUCTION ? 'error' : 'debug',
        type: 'string',
        category: 'logging'
      },
      {
        key: 'features',
        value: {
          ai_assistant: true,
          video_calls: true,
          biometric_auth: false,
          advanced_analytics: true
        },
        type: 'json',
        category: 'features'
      }
    ];

    defaults.forEach(config => {
      this.configs.set(config.key, config);
    });
  }

  private async loadSchema(): Promise<void> {
    try {
      const response = await fetch('/api/config/schema');
      if (response.ok) {
        this.schema = await response.json();
      }
    } catch (error) {
      console.error('Failed to load config schema:', error);
    }
  }

  // Feature Flags
  private async loadFeatureFlags(): Promise<void> {
    try {
      const response = await fetch('/api/feature-flags', {
        headers: {
          'X-Environment': this.environment
        }
      });

      if (response.ok) {
        const flags = await response.json();
        flags.forEach((flag: FeatureFlag) => {
          if (flag.environments.includes(this.environment)) {
            this.featureFlags.set(flag.id, flag);
          }
        });
      }
    } catch (error) {
      console.error('Failed to load feature flags:', error);
      this.loadDefaultFeatureFlags();
    }
  }

  private loadDefaultFeatureFlags(): void {
    const defaults: FeatureFlag[] = [
      {
        id: 'new_dashboard',
        name: 'New Dashboard UI',
        type: FeatureFlagType.BOOLEAN,
        value: true,
        enabled: true,
        environments: [Environment.DEVELOPMENT, Environment.STAGING],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'ai_features',
        name: 'AI Assistant Features',
        type: FeatureFlagType.BOOLEAN,
        value: true,
        enabled: true,
        environments: [Environment.DEVELOPMENT, Environment.STAGING, Environment.PRODUCTION],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'maintenance_mode',
        name: 'Maintenance Mode',
        type: FeatureFlagType.BOOLEAN,
        value: false,
        enabled: true,
        environments: [Environment.PRODUCTION],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'max_concurrent_users',
        name: 'Maximum Concurrent Users',
        type: FeatureFlagType.NUMBER,
        value: 1000,
        enabled: true,
        environments: [Environment.PRODUCTION],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    defaults.forEach(flag => {
      this.featureFlags.set(flag.id, flag);
    });
  }

  // Real-time Sync
  private startConfigSync(): void {
    if (typeof window === 'undefined') return;

    // Sync every 5 minutes
    setInterval(() => {
      this.syncConfigurations();
    }, 300000);

    // Listen for storage events (cross-tab sync)
    window.addEventListener('storage', (event) => {
      if (event.key?.startsWith('config_')) {
        const configKey = event.key.replace('config_', '');
        if (event.newValue) {
          try {
            const value = JSON.parse(event.newValue);
            this.updateLocalConfig(configKey, value);
          } catch (error) {
            console.error('Failed to parse config from storage:', error);
          }
        }
      }
    });
  }

  private async syncConfigurations(): Promise<void> {
    try {
      await this.loadConfigurations();
      await this.loadFeatureFlags();
      
      // Notify listeners of any changes
      this.notifyAllListeners();
    } catch (error) {
      console.error('Failed to sync configurations:', error);
    }
  }

  // Public API - Configuration
  public get<T = any>(key: string, defaultValue?: T): T {
    // Check cache first
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.value as T;
    }

    const config = this.configs.get(key);
    if (!config) {
      return defaultValue as T;
    }

    let value = config.value;

    // Decrypt if needed
    if (config.encrypted) {
      value = this.decrypt(value);
    }

    // Validate
    if (config.validations) {
      this.validateConfig(key, value, config.validations);
    }

    // Cache the value
    this.cache.set(key, { value, timestamp: Date.now() });

    return value as T;
  }

  public set(key: string, value: any, options?: Partial<ConfigValue>): void {
    const existing = this.configs.get(key);
    
    const config: ConfigValue = {
      key,
      value,
      type: options?.type || this.detectType(value),
      ...options
    };

    // Validate before setting
    if (config.validations) {
      this.validateConfig(key, value, config.validations);
    }

    // Encrypt if needed
    if (config.encrypted) {
      config.value = this.encrypt(value);
    }

    this.configs.set(key, config);
    
    // Clear cache
    this.cache.delete(key);

    // Persist to storage
    if (typeof window !== 'undefined') {
      localStorage.setItem(`config_${key}`, JSON.stringify(config));
    }

    // Notify listeners
    this.notifyListeners(key, value);

    // Sync to server
    this.persistConfig(config);
  }

  public getAll(category?: string): Record<string, any> {
    const result: Record<string, any> = {};
    
    this.configs.forEach((config, key) => {
      if (!category || config.category === category) {
        result[key] = this.get(key);
      }
    });

    return result;
  }

  public getCategories(): ConfigCategory[] {
    const categories = new Map<string, ConfigCategory>();

    this.configs.forEach(config => {
      const category = config.category || 'general';
      
      if (!categories.has(category)) {
        categories.set(category, {
          id: category,
          name: category.charAt(0).toUpperCase() + category.slice(1),
          order: categories.size,
          configs: []
        });
      }

      categories.get(category)!.configs.push(config);
    });

    return Array.from(categories.values()).sort((a, b) => a.order - b.order);
  }

  // Feature Flags
  public isFeatureEnabled(flagId: string, context?: Record<string, any>): boolean {
    const flag = this.featureFlags.get(flagId);
    
    if (!flag || !flag.enabled) {
      return false;
    }

    // Check rules
    if (flag.rules && flag.rules.length > 0) {
      const sortedRules = [...flag.rules].sort((a, b) => a.priority - b.priority);
      
      for (const rule of sortedRules) {
        if (this.evaluateRule(rule, context)) {
          return rule.value;
        }
      }
    }

    // Handle percentage rollout
    if (flag.type === FeatureFlagType.PERCENTAGE) {
      const userId = context?.userId || 'anonymous';
      const hash = this.hashString(flagId + userId);
      const percentage = (hash % 100) + 1;
      return percentage <= flag.value;
    }

    return flag.type === FeatureFlagType.BOOLEAN ? flag.value : true;
  }

  public getFeatureValue<T = any>(flagId: string, defaultValue?: T): T {
    const flag = this.featureFlags.get(flagId);
    
    if (!flag || !flag.enabled) {
      return defaultValue as T;
    }

    return flag.value as T;
  }

  public getAllFeatureFlags(): FeatureFlag[] {
    return Array.from(this.featureFlags.values());
  }

  public async updateFeatureFlag(flagId: string, updates: Partial<FeatureFlag>): Promise<void> {
    const flag = this.featureFlags.get(flagId);
    
    if (!flag) {
      throw new Error(`Feature flag ${flagId} not found`);
    }

    const updated = { ...flag, ...updates, updatedAt: new Date() };
    this.featureFlags.set(flagId, updated);

    // Persist to server
    try {
      await fetch(`/api/feature-flags/${flagId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
    } catch (error) {
      console.error('Failed to update feature flag:', error);
    }
  }

  // Environment
  public getEnvironment(): Environment {
    return this.environment;
  }

  public isProduction(): boolean {
    return this.environment === Environment.PRODUCTION;
  }

  public isDevelopment(): boolean {
    return this.environment === Environment.DEVELOPMENT;
  }

  // Validation
  private validateConfig(key: string, value: any, validations: ConfigValidation[]): void {
    for (const validation of validations) {
      let isValid = true;

      switch (validation.type) {
        case 'required':
          isValid = value !== null && value !== undefined && value !== '';
          break;
          
        case 'min':
          isValid = typeof value === 'number' ? value >= validation.value : value.length >= validation.value;
          break;
          
        case 'max':
          isValid = typeof value === 'number' ? value <= validation.value : value.length <= validation.value;
          break;
          
        case 'regex':
          isValid = new RegExp(validation.value).test(String(value));
          break;
          
        case 'enum':
          isValid = Array.isArray(validation.value) && validation.value.includes(value);
          break;
          
        case 'custom':
          isValid = validation.validator ? validation.validator(value) : true;
          break;
      }

      if (!isValid) {
        throw new Error(`Config validation failed for ${key}: ${validation.message}`);
      }
    }
  }

  // Listeners
  public onChange(key: string, callback: (value: any) => void): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    
    this.listeners.get(key)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(key)?.delete(callback);
    };
  }

  private notifyListeners(key: string, value: any): void {
    const listeners = this.listeners.get(key);
    if (listeners) {
      listeners.forEach(callback => callback(value));
    }
  }

  private notifyAllListeners(): void {
    this.listeners.forEach((callbacks, key) => {
      const value = this.get(key);
      callbacks.forEach(callback => callback(value));
    });
  }

  // Helper Methods
  private detectType(value: any): 'string' | 'number' | 'boolean' | 'json' {
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    return 'json';
  }

  private encrypt(value: any): string {
    // Simple base64 encoding for demo - use proper encryption in production
    return btoa(JSON.stringify(value));
  }

  private decrypt(value: string): any {
    // Simple base64 decoding for demo - use proper decryption in production
    try {
      return JSON.parse(atob(value));
    } catch {
      return value;
    }
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private evaluateRule(rule: FeatureRule, context?: Record<string, any>): boolean {
    if (!context) return false;

    switch (rule.type) {
      case 'user':
        return context.userId === rule.condition;
        
      case 'role':
        return context.userRole === rule.condition;
        
      case 'time':
        const now = new Date();
        const [start, end] = rule.condition.split('-');
        const startTime = new Date(start);
        const endTime = new Date(end);
        return now >= startTime && now <= endTime;
        
      case 'custom':
        try {
          const fn = new Function('context', rule.condition);
          return fn(context);
        } catch {
          return false;
        }
        
      default:
        return false;
    }
  }

  private async persistConfig(config: ConfigValue): Promise<void> {
    try {
      await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
    } catch (error) {
      console.error('Failed to persist config:', error);
    }
  }

  private updateLocalConfig(key: string, config: ConfigValue): void {
    this.configs.set(key, config);
    this.cache.delete(key);
    this.notifyListeners(key, config.value);
  }

  // Export/Import
  public exportConfig(): string {
    const data = {
      environment: this.environment,
      configs: Array.from(this.configs.values()),
      featureFlags: Array.from(this.featureFlags.values()),
      timestamp: new Date().toISOString()
    };
    
    return JSON.stringify(data, null, 2);
  }

  public importConfig(jsonString: string): void {
    try {
      const data = JSON.parse(jsonString);
      
      // Import configs
      if (data.configs) {
        data.configs.forEach((config: ConfigValue) => {
          this.configs.set(config.key, config);
        });
      }

      // Import feature flags
      if (data.featureFlags) {
        data.featureFlags.forEach((flag: FeatureFlag) => {
          this.featureFlags.set(flag.id, flag);
        });
      }

      // Clear cache and notify
      this.cache.clear();
      this.notifyAllListeners();
    } catch (error) {
      throw new Error('Invalid configuration data');
    }
  }
}

export default ConfigService.getInstance();
