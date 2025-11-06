/**
 * Unit Tests for MCP Tool Handlers
 * 
 * Tests the routing and execution logic for all 4 MCP tools:
 * - handleToolCall (central router)
 * - handleGetEventCategories
 * - handleGetAgeCategories
 * - handleValidateEventData
 * - handleFormatEventDate
 * 
 * Verifies:
 * - Correct tool routing
 * - Parameter validation with Zod
 * - MCP response formatting
 * - Error handling
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { handleToolCall } from '../tools/handlers.js';

describe('handleToolCall - Router', () => {
  it('should route to get-event-categories handler', async () => {
    const result = await handleToolCall('get-event-categories', {});
    
    expect(result).toHaveProperty('content');
    expect(result.content[0].type).toBe('text');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('categories');
    expect(Array.isArray(data.categories)).toBe(true);
  });

  it('should route to get-age-categories handler', async () => {
    const result = await handleToolCall('get-age-categories', {});
    
    expect(result).toHaveProperty('content');
    expect(result.content[0].type).toBe('text');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('categories');
    expect(Array.isArray(data.categories)).toBe(true);
  });

  it('should route to validate-event-data handler', async () => {
    const args = {
      title: 'Test Event',
      city: 'Warsaw',
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: 'Test info',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    expect(result).toHaveProperty('content');
    expect(result.content[0].type).toBe('text');
  });

  it('should route to format-event-date handler', async () => {
    const args = { date: '2025-12-25T19:00:00Z' };
    
    const result = await handleToolCall('format-event-date', args);
    
    expect(result).toHaveProperty('content');
    expect(result.content[0].type).toBe('text');
  });

  it('should return error for unknown tool', async () => {
    const result = await handleToolCall('unknown-tool', {});
    
    expect(result).toHaveProperty('isError', true);
    expect(result.content[0].type).toBe('text');
    const errorData = JSON.parse(result.content[0].text);
    expect(errorData).toHaveProperty('error');
    expect(errorData.error).toContain('Unknown tool');
  });
});

describe('handleGetEventCategories', () => {
  it('should return 8 event categories', async () => {
    const result = await handleToolCall('get-event-categories', {});
    
    const data = JSON.parse(result.content[0].text);
    expect(data.categories).toHaveLength(8);
  });

  it('should return categories with value and label fields', async () => {
    const result = await handleToolCall('get-event-categories', {});
    
    const data = JSON.parse(result.content[0].text);
    data.categories.forEach((cat: any) => {
      expect(cat).toHaveProperty('value');
      expect(cat).toHaveProperty('label');
    });
  });

  it('should not require any parameters', async () => {
    const result = await handleToolCall('get-event-categories', {});
    
    expect(result).not.toHaveProperty('isError');
  });

  it('should ignore extra parameters', async () => {
    const result = await handleToolCall('get-event-categories', { unused: 'param' });
    
    expect(result).not.toHaveProperty('isError');
    const data = JSON.parse(result.content[0].text);
    expect(data.categories).toHaveLength(8);
  });
});

describe('handleGetAgeCategories', () => {
  it('should return 7 age categories', async () => {
    const result = await handleToolCall('get-age-categories', {});
    
    const data = JSON.parse(result.content[0].text);
    expect(data.categories).toHaveLength(7);
  });

  it('should return categories with value and label fields', async () => {
    const result = await handleToolCall('get-age-categories', {});
    
    const data = JSON.parse(result.content[0].text);
    data.categories.forEach((cat: any) => {
      expect(cat).toHaveProperty('value');
      expect(cat).toHaveProperty('label');
    });
  });

  it('should not require any parameters', async () => {
    const result = await handleToolCall('get-age-categories', {});
    
    expect(result).not.toHaveProperty('isError');
  });

  it('should have "wszystkie" as first category', async () => {
    const result = await handleToolCall('get-age-categories', {});
    
    const data = JSON.parse(result.content[0].text);
    expect(data.categories[0].value).toBe('wszystkie');
  });
});

describe('handleValidateEventData - Success Cases', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15'));
  });

  it('should validate correct event data', async () => {
    const args = {
      title: 'Koncert Chopina',
      city: 'Warszawa',
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: 'Wieczór muzyki klasycznej',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    expect(result).not.toHaveProperty('isError');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('valid', true);
    expect(data).toHaveProperty('data');
  });

  it('should return normalized data on success', async () => {
    const args = {
      title: '  Koncert  ',
      city: '  Warszawa  ',
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: '  Info  ',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    const data = JSON.parse(result.content[0].text);
    expect(data.valid).toBe(true);
    expect(data.data.title).toBe('Koncert');
    expect(data.data.city).toBe('Warszawa');
    expect(data.data.key_information).toBe('Info');
  });
});

describe('handleValidateEventData - Error Cases', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15'));
  });

  it('should return validation errors for invalid data', async () => {
    const args = {
      title: '', // Empty
      city: 'a'.repeat(51), // Too long
      event_date: '2020-01-01T00:00:00Z', // Past date
      category: 'invalid',
      age_category: 'dorosli',
      key_information: 'Info',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    expect(result).not.toHaveProperty('isError');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('valid', false);
    expect(data).toHaveProperty('errors');
    expect(Object.keys(data.errors).length).toBeGreaterThan(0);
  });

  it('should return error for missing required field (Zod schema validation)', async () => {
    const args = {
      title: 'Koncert',
      // missing city
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: 'Info',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    // Zod schema validation fails before validateEventData, returns error
    expect(result).toHaveProperty('isError', true);
    const errorData = JSON.parse(result.content[0].text);
    expect(errorData).toHaveProperty('error');
  });

  it('should return error for Zod validation failure (wrong type)', async () => {
    const args = {
      title: 123, // Wrong type
      city: 'Warszawa',
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: 'Info',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    // Zod schema validation fails, returns isError:true
    expect(result).toHaveProperty('isError', true);
    const errorData = JSON.parse(result.content[0].text);
    expect(errorData).toHaveProperty('error');
  });
});

describe('handleFormatEventDate - Success Cases', () => {
  it('should format ISO 8601 datetime to YYYY-MM-DD', async () => {
    const args = { date: '2025-12-25T19:00:00Z' };
    
    const result = await handleToolCall('format-event-date', args);
    
    expect(result).not.toHaveProperty('isError');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('formatted', '2025-12-25');
    expect(data).toHaveProperty('original', '2025-12-25T19:00:00Z');
  });

  it('should accept YYYY-MM-DD format', async () => {
    const args = { date: '2025-12-25' };
    
    const result = await handleToolCall('format-event-date', args);
    
    const data = JSON.parse(result.content[0].text);
    expect(data.formatted).toBe('2025-12-25');
  });

  it('should handle dates with milliseconds', async () => {
    const args = { date: '2025-12-25T19:00:00.123Z' };
    
    const result = await handleToolCall('format-event-date', args);
    
    const data = JSON.parse(result.content[0].text);
    expect(data.formatted).toBe('2025-12-25');
  });
});

describe('handleFormatEventDate - Error Cases', () => {
  it('should return error for invalid date', async () => {
    const args = { date: 'invalid-date' };
    
    const result = await handleToolCall('format-event-date', args);
    
    expect(result).not.toHaveProperty('isError');
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('error');
    expect(data.error).toContain('Invalid date format');
  });

  it('should return error for empty date', async () => {
    const args = { date: '' };
    
    const result = await handleToolCall('format-event-date', args);
    
    const data = JSON.parse(result.content[0].text);
    expect(data).toHaveProperty('error');
  });

  it('should return error for missing date parameter', async () => {
    const args = {};
    
    const result = await handleToolCall('format-event-date', args);
    
    // Should fail Zod validation
    expect(result).toHaveProperty('isError', true);
    const errorData = JSON.parse(result.content[0].text);
    expect(errorData).toHaveProperty('error');
  });
});

describe('Error Handling', () => {
  it('should catch and format errors from handlers', async () => {
    // Test unknown tool error handling
    const result = await handleToolCall('nonexistent-tool', {});
    
    expect(result).toHaveProperty('isError', true);
    expect(result.content[0]).toHaveProperty('type', 'text');
    const errorData = JSON.parse(result.content[0].text);
    expect(errorData).toHaveProperty('error');
  });

  it('should return proper error structure', async () => {
    const result = await handleToolCall('unknown', {});
    
    expect(result).toMatchObject({
      content: expect.arrayContaining([
        expect.objectContaining({
          type: 'text',
          text: expect.any(String),
        }),
      ]),
      isError: true,
    });
  });
});

describe('Parameter Validation', () => {
  it('should validate validate-event-data parameters with Zod', async () => {
    const args = {
      title: 123, // Invalid type
      city: 'Warszawa',
      event_date: '2025-12-25T19:00:00Z',
      category: 'koncerty',
      age_category: 'dorosli',
      key_information: 'Info',
    };
    
    const result = await handleToolCall('validate-event-data', args);
    
    // Zod validation fails, returns error response
    expect(result).toHaveProperty('isError', true);
  });

  it('should validate format-event-date parameters with Zod', async () => {
    const args = { date: 123 }; // Invalid type
    
    const result = await handleToolCall('format-event-date', args);
    
    expect(result).toHaveProperty('isError', true);
  });
});
