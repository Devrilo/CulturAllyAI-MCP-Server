import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Test environment
    environment: 'node',
    
    // Globals (optional - enables describe, it, expect without imports)
    globals: true,
    
    // Coverage configuration (zgodnie z CulturAllyAI - 80% threshold)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.config.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70, // Lower threshold for branches - edge case error paths hard to test
        statements: 80,
      },
    },
    
    // Include test files
    include: ['src/**/*.test.ts'],
    
    // Exclude files
    exclude: ['node_modules/', 'dist/'],
  },
});
