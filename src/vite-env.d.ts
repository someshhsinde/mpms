/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_API_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_ENVIRONMENT: string
  readonly VITE_ENABLE_AI_ASSISTANT: string
  readonly VITE_ENABLE_VIDEO_CALLS: string
  readonly VITE_ENABLE_BIOMETRIC_AUTH: string
  readonly VITE_ENABLE_ADVANCED_ANALYTICS: string
  readonly VITE_ENABLE_REAL_TIME_SYNC: string
  readonly VITE_SESSION_TIMEOUT: string
  readonly VITE_MAX_LOGIN_ATTEMPTS: string
  readonly VITE_ENABLE_2FA: string
  readonly VITE_LOG_LEVEL: string
  readonly VITE_ENABLE_MONITORING: string
  readonly VITE_MONITORING_ENDPOINT: string
  readonly VITE_MAX_UPLOAD_SIZE: string
  readonly VITE_MAX_CONCURRENT_USERS: string
  readonly VITE_MOCK_DATA: string
  readonly VITE_ENABLE_DEV_TOOLS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
