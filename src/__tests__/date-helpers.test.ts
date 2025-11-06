/**
 * Unit Tests for Date Helper Functions
 * 
 * Tests ISO 8601 to YYYY-MM-DD conversion and event date formatting.
 * 
 * Key test scenarios:
 * - Valid ISO 8601 datetime conversion
 * - YYYY-MM-DD passthrough
 * - Invalid date format handling
 * - Edge cases (empty strings, malformed dates)
 */

import { describe, it, expect } from 'vitest';
import { fromISODateTime, formatEventDate } from '../utils/date-helpers.js';

describe('fromISODateTime', () => {
  it('should convert ISO 8601 datetime to YYYY-MM-DD', () => {
    const isoDateTime = '2025-01-15T14:30:00Z';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should handle ISO datetime with milliseconds', () => {
    const isoDateTime = '2025-01-15T14:30:00.123Z';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should handle ISO datetime with timezone offset', () => {
    const isoDateTime = '2025-01-15T14:30:00+01:00';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should handle ISO datetime without timezone', () => {
    const isoDateTime = '2025-01-15T14:30:00';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should return YYYY-MM-DD unchanged', () => {
    const dateOnly = '2025-01-15';
    const result = fromISODateTime(dateOnly);
    
    expect(result).toBe('2025-01-15');
  });

  it('should handle midnight time', () => {
    const isoDateTime = '2025-01-15T00:00:00Z';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should handle end of day time', () => {
    const isoDateTime = '2025-01-15T23:59:59Z';
    const result = fromISODateTime(isoDateTime);
    
    expect(result).toBe('2025-01-15');
  });

  it('should return original string when no T separator found', () => {
    const malformedDate = 'not-a-date';
    const result = fromISODateTime(malformedDate);
    
    // When there's no 'T', split returns original string
    expect(result).toBe('not-a-date');
  });

  it('should return empty string for empty input', () => {
    const emptyDate = '';
    const result = fromISODateTime(emptyDate);
    
    expect(result).toBe('');
  });

  it('should not handle dates with space separator (expects T)', () => {
    const dateWithSpace = '2025-01-15 14:30:00';
    const result = fromISODateTime(dateWithSpace);
    
    // Function expects 'T' separator, not space
    expect(result).toBe('2025-01-15 14:30:00');
  });
});

describe('formatEventDate', () => {
  it('should format valid ISO 8601 datetime', () => {
    const isoDateTime = '2025-01-15T14:30:00Z';
    const result = formatEventDate(isoDateTime);
    
    expect(result).toHaveProperty('formatted', '2025-01-15');
    expect(result).toHaveProperty('original', isoDateTime);
    expect(result.error).toBeUndefined();
  });

  it('should format valid YYYY-MM-DD date', () => {
    const dateOnly = '2025-01-15';
    const result = formatEventDate(dateOnly);
    
    expect(result).toHaveProperty('formatted', '2025-01-15');
    expect(result).toHaveProperty('original', dateOnly);
    expect(result.error).toBeUndefined();
  });

  it('should validate date format correctly', () => {
    const validDate = '2025-01-15';
    const result = formatEventDate(validDate);
    
    expect(result.formatted).toBe('2025-01-15');
    expect(result.error).toBeUndefined();
  });

  it('should reject date with invalid year', () => {
    const invalidDate = '25-01-15'; // 2-digit year
    const result = formatEventDate(invalidDate);
    
    expect(result.error).toBeDefined();
    expect(result.error).toContain('Invalid date format');
    expect(result.formatted).toBeUndefined();
  });

  it('should reject date with invalid month format', () => {
    const invalidDate = '2025-13-15'; // Month > 12
    const result = formatEventDate(invalidDate);
    
    // Invalid ISO 8601, Date constructor may fail
    expect(result.error).toBeDefined();
  });

  it('should reject date with invalid day format', () => {
    const invalidDate = '2025-01-32'; // Day > 31
    const result = formatEventDate(invalidDate);
    
    // Invalid ISO 8601, Date constructor may fail
    expect(result.error).toBeDefined();
  });

  it('should accept date with single-digit month (valid JS Date)', () => {
    const invalidDate = '2025-1-15'; // Month not zero-padded
    const result = formatEventDate(invalidDate);
    
    // JavaScript Date accepts this
    expect(result.formatted).toBeDefined();
  });

  it('should accept date with single-digit day (valid JS Date)', () => {
    const invalidDate = '2025-01-5'; // Day not zero-padded
    const result = formatEventDate(invalidDate);
    
    // JavaScript Date accepts this
    expect(result.formatted).toBeDefined();
  });

  it('should reject empty string', () => {
    const emptyDate = '';
    const result = formatEventDate(emptyDate);
    
    expect(result.error).toBeDefined();
    expect(result.error).toContain('Invalid date format');
    expect(result.formatted).toBeUndefined();
  });

  it('should reject non-date string', () => {
    const nonDate = 'not a date';
    const result = formatEventDate(nonDate);
    
    expect(result.error).toBeDefined();
    expect(result.error).toContain('Invalid date format');
    expect(result.formatted).toBeUndefined();
  });

  it('should accept valid month boundaries (01)', () => {
    const result = formatEventDate('2025-01-15');
    expect(result.formatted).toBe('2025-01-15');
    expect(result.error).toBeUndefined();
  });

  it('should accept valid month boundaries (12)', () => {
    const result = formatEventDate('2025-12-15');
    expect(result.formatted).toBe('2025-12-15');
    expect(result.error).toBeUndefined();
  });

  it('should accept valid day boundaries (01)', () => {
    const result = formatEventDate('2025-01-01');
    expect(result.formatted).toBe('2025-01-01');
    expect(result.error).toBeUndefined();
  });

  it('should accept valid day boundaries (31)', () => {
    const result = formatEventDate('2025-01-31');
    expect(result.formatted).toBe('2025-01-31');
    expect(result.error).toBeUndefined();
  });

  it('should handle ISO datetime conversion then validation', () => {
    const isoDateTime = '2025-12-31T23:59:59Z';
    const result = formatEventDate(isoDateTime);
    
    expect(result.formatted).toBe('2025-12-31');
    expect(result.error).toBeUndefined();
  });

  it('should return error object structure', () => {
    const invalidDate = 'invalid';
    const result = formatEventDate(invalidDate);
    
    expect(result).toHaveProperty('error');
    expect(typeof result.error).toBe('string');
    expect(result.formatted).toBeUndefined();
  });
});
