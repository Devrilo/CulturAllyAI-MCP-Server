/**
 * Vitest Test Setup
 * 
 * Global configuration and utilities for all test files.
 * This file is loaded before any test execution.
 */

import { beforeEach, afterEach } from 'vitest';

/**
 * Custom matchers and test utilities can be added here
 * 
 * Example:
 * import { expect } from 'vitest';
 * 
 * expect.extend({
 *   toBeValidMcpResponse(received) {
 *     const pass = received.content && Array.isArray(received.content);
 *     return {
 *       message: () => `expected ${received} to be valid MCP response`,
 *       pass,
 *     };
 *   },
 * });
 */

// Ensure clean test environment
beforeEach(() => {
  // Reset any global state if needed
});

afterEach(() => {
  // Cleanup after each test
});
