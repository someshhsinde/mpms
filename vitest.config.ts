/// <reference types="vitest" />
import { defineConfig, mergeConfig } from 'vite';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        exclude: [
          'node_modules/',
          'src/test/',
          '*.config.ts',
          '*.config.js',
          'src/main.tsx',
          'src/vite-env.d.ts',
          'dist/'
        ],
        all: true,
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      },
      include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],
      testTimeout: 20000,
      hookTimeout: 20000,
      teardownTimeout: 10000,
      isolate: true,
      threads: true,
      mockReset: true,
      restoreMocks: true,
      clearMocks: true
    }
  })
);
