/**
 * Unit Tests for MCP Response Formatters
 * 
 * Tests the formatMcpResponse and formatMcpError functions that wrap
 * data in MCP SDK-compliant response structures.
 * 
 * Key test scenarios:
 * - Response structure validation
 * - JSON serialization
 * - Error response formatting
 * - Type safety and edge cases
 */

import { describe, it, expect } from 'vitest';
import { formatMcpResponse, formatMcpError } from '../utils/formatters.js';

describe('formatMcpResponse', () => {
  it('should wrap data in MCP response structure', () => {
    const data = { test: 'value' };
    const result = formatMcpResponse(data);
    
    expect(result).toHaveProperty('content');
    expect(Array.isArray(result.content)).toBe(true);
    expect(result.content).toHaveLength(1);
  });

  it('should create content item with type "text"', () => {
    const data = { test: 'value' };
    const result = formatMcpResponse(data);
    
    expect(result.content[0]).toHaveProperty('type', 'text');
    expect(result.content[0]).toHaveProperty('text');
  });

  it('should JSON stringify the data with pretty printing', () => {
    const data = { name: 'Test', value: 123 };
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toEqual(data);
    
    // Check for pretty printing (contains newlines)
    expect(result.content[0].text).toContain('\n');
  });

  it('should handle arrays', () => {
    const data = [1, 2, 3];
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toEqual(data);
  });

  it('should handle strings', () => {
    const data = 'simple string';
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toBe(data);
  });

  it('should handle numbers', () => {
    const data = 42;
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toBe(data);
  });

  it('should handle booleans', () => {
    const data = true;
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toBe(data);
  });

  it('should handle null', () => {
    const data = null;
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toBe(null);
  });

  it('should handle nested objects', () => {
    const data = {
      user: {
        name: 'John',
        address: {
          city: 'Warsaw',
          country: 'Poland',
        },
      },
    };
    const result = formatMcpResponse(data);
    
    const parsedData = JSON.parse(result.content[0].text);
    expect(parsedData).toEqual(data);
  });

  it('should not have isError flag set to true', () => {
    const data = { test: 'value' };
    const result = formatMcpResponse(data);
    
    expect('isError' in result ? result.isError : undefined).not.toBe(true);
  });
});

describe('formatMcpError', () => {
  it('should wrap error in MCP response structure', () => {
    const result = formatMcpError('Test error');
    
    expect(result).toHaveProperty('content');
    expect(Array.isArray(result.content)).toBe(true);
    expect(result.content).toHaveLength(1);
  });

  it('should set isError flag to true', () => {
    const result = formatMcpError('Test error');
    
    expect(result).toHaveProperty('isError', true);
  });

  it('should include error message', () => {
    const message = 'Validation failed';
    const result = formatMcpError(message);
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError).toHaveProperty('error', message);
  });

  it('should include optional details', () => {
    const message = 'Validation failed';
    const details = { tool: 'validate-event-data', field: 'title' };
    const result = formatMcpError(message, details);
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError.error).toBe(message);
    expect(parsedError.tool).toBe(details.tool);
    expect(parsedError.field).toBe(details.field);
  });

  it('should handle empty details object', () => {
    const message = 'Error occurred';
    const result = formatMcpError(message, {});
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError).toHaveProperty('error', message);
  });

  it('should handle undefined details', () => {
    const message = 'Error occurred';
    const result = formatMcpError(message);
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError).toHaveProperty('error', message);
    expect(Object.keys(parsedError)).toHaveLength(1);
  });

  it('should JSON stringify error with pretty printing', () => {
    const result = formatMcpError('Test error', { code: 400 });
    
    // Check for pretty printing (contains newlines)
    expect(result.content[0].text).toContain('\n');
  });

  it('should handle complex detail objects', () => {
    const message = 'Complex error';
    const details = {
      tool: 'validate-event-data',
      errors: [
        { field: 'title', message: 'Required' },
        { field: 'date', message: 'Invalid format' },
      ],
      timestamp: '2025-01-15T10:00:00Z',
    };
    const result = formatMcpError(message, details);
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError.error).toBe(message);
    expect(parsedError.errors).toEqual(details.errors);
    expect(parsedError.timestamp).toBe(details.timestamp);
  });

  it('should handle special characters in message', () => {
    const message = 'Error with "quotes" and \\backslashes\\ and \nnewlines';
    const result = formatMcpError(message);
    
    const parsedError = JSON.parse(result.content[0].text);
    expect(parsedError.error).toBe(message);
  });
});
