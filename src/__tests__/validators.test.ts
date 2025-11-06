/**
 * Unit Tests for Event Data Validators
 * 
 * Tests comprehensive validation rules for event data including:
 * - Field length constraints
 * - ISO 8601 datetime format
 * - Future date validation
 * - Category enum validation
 * - Whitespace trimming
 * - Error message formatting
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateEventData } from '../utils/validators.js';
import type { EventValidationInput } from '../utils/validators.js';

// Helper to create valid event data
function createValidEvent(overrides?: Partial<EventValidationInput>): EventValidationInput {
  return {
    title: 'Koncert Chopina',
    city: 'Warszawa',
    event_date: '2025-12-25T19:00:00Z',
    category: 'koncerty',
    age_category: 'dorosli',
    key_information: 'Wieczór muzyki klasycznej',
    ...overrides,
  };
}

describe('validateEventData - Success Cases', () => {
  beforeEach(() => {
    // Reset time-related tests to consistent state
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15'));
  });

  it('should validate correct event data', () => {
    const input = createValidEvent();
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data).toEqual(input);
    }
  });

  it('should trim whitespace from title', () => {
    const input = createValidEvent({ title: '  Koncert Chopina  ' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.title).toBe('Koncert Chopina');
    }
  });

  it('should trim whitespace from city', () => {
    const input = createValidEvent({ city: '  Warszawa  ' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.city).toBe('Warszawa');
    }
  });

  it('should trim whitespace from key_information', () => {
    const input = createValidEvent({ key_information: '  Info  ' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.key_information).toBe('Info');
    }
  });

  it('should accept title at minimum length (1 char)', () => {
    const input = createValidEvent({ title: 'A' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept title at maximum length (100 chars)', () => {
    const input = createValidEvent({ title: 'a'.repeat(100) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept city at minimum length (1 char)', () => {
    const input = createValidEvent({ city: 'A' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept city at maximum length (50 chars)', () => {
    const input = createValidEvent({ city: 'a'.repeat(50) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept key_information at minimum length (1 char)', () => {
    const input = createValidEvent({ key_information: 'A' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept key_information at maximum length (200 chars)', () => {
    const input = createValidEvent({ key_information: 'a'.repeat(200) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept today\'s date', () => {
    const input = createValidEvent({ event_date: '2025-01-15T10:00:00Z' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept future date', () => {
    const input = createValidEvent({ event_date: '2025-12-31T23:59:59Z' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(true);
  });

  it('should accept all event categories', () => {
    const categories = [
      'koncerty',
      'imprezy',
      'teatr_i_taniec',
      'sztuka_i_wystawy',
      'literatura',
      'kino',
      'festiwale',
      'inne',
    ] as const;
    
    categories.forEach((category) => {
      const input = createValidEvent({ category });
      const result = validateEventData(input);
      
      expect(result.valid).toBe(true);
    });
  });

  it('should accept all age categories', () => {
    const ageCategories = [
      'wszystkie',
      'najmlodsi',
      'dzieci',
      'nastolatkowie',
      'mlodzi_dorosli',
      'dorosli',
      'osoby_starsze',
    ] as const;
    
    ageCategories.forEach((age_category) => {
      const input = createValidEvent({ age_category });
      const result = validateEventData(input);
      
      expect(result.valid).toBe(true);
    });
  });
});

describe('validateEventData - Error Cases', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15'));
  });

  it('should reject empty title', () => {
    const input = createValidEvent({ title: '' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.title).toBeDefined();
      expect(result.errors.title[0]).toContain('wymagany');
    }
  });

  it('should reject title exceeding 100 characters', () => {
    const input = createValidEvent({ title: 'a'.repeat(101) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.title).toBeDefined();
      expect(result.errors.title[0]).toContain('100');
    }
  });

  it('should reject empty city', () => {
    const input = createValidEvent({ city: '' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.city).toBeDefined();
      expect(result.errors.city[0]).toContain('wymagane');
    }
  });

  it('should reject city exceeding 50 characters', () => {
    const input = createValidEvent({ city: 'a'.repeat(51) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.city).toBeDefined();
      expect(result.errors.city[0]).toContain('50');
    }
  });

  it('should reject empty key_information', () => {
    const input = createValidEvent({ key_information: '' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.key_information).toBeDefined();
      expect(result.errors.key_information[0]).toContain('wymagane');
    }
  });

  it('should reject key_information exceeding 200 characters', () => {
    const input = createValidEvent({ key_information: 'a'.repeat(201) });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.key_information).toBeDefined();
      expect(result.errors.key_information[0]).toContain('200');
    }
  });

  it('should reject invalid date format', () => {
    const input = createValidEvent({ event_date: 'not-a-date' as any });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.event_date).toBeDefined();
    }
  });

  it('should reject past date', () => {
    const input = createValidEvent({ event_date: '2020-01-01T00:00:00Z' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.event_date).toBeDefined();
      expect(result.errors.event_date[0]).toContain('przeszłości');
    }
  });

  it('should reject invalid category', () => {
    const input = createValidEvent({ category: 'invalid_category' as any });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.category).toBeDefined();
      expect(result.errors.category[0]).toContain('kategoria');
    }
  });

  it('should reject invalid age_category', () => {
    const input = createValidEvent({ age_category: 'invalid_age' as any });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.age_category).toBeDefined();
      expect(result.errors.age_category[0]).toContain('kategoria');
    }
  });

  it('should return multiple errors for multiple invalid fields', () => {
    const input = createValidEvent({
      title: '',
      city: 'a'.repeat(51),
      event_date: '2020-01-01T00:00:00Z',
    });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(3);
      expect(result.errors.title).toBeDefined();
      expect(result.errors.city).toBeDefined();
      expect(result.errors.event_date).toBeDefined();
    }
  });

  it('should provide Polish error messages', () => {
    const input = createValidEvent({ title: '' });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      // Check that error messages are in Polish
      const errorMessage = result.errors.title[0];
      expect(errorMessage).toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/); // Contains Polish characters
    }
  });
});

describe('validateEventData - Edge Cases', () => {
  it('should trim and accept title with whitespace (Zod trims but still validates length)', () => {
    const input = createValidEvent({ title: '   A   ' });
    const result = validateEventData(input);
    
    // Zod trims AFTER validation, so '   ' has length > 1 and passes min check
    expect(result.valid).toBe(true);
  });

  it('should trim and accept city with whitespace', () => {
    const input = createValidEvent({ city: '   B   ' });
    const result = validateEventData(input);
    
    // Zod trims AFTER validation
    expect(result.valid).toBe(true);
  });

  it('should trim and accept key_information with whitespace', () => {
    const input = createValidEvent({ key_information: '   C   ' });
    const result = validateEventData(input);
    
    // Zod trims AFTER validation
    expect(result.valid).toBe(true);
  });

  it('should handle mixed valid and invalid fields', () => {
    const input = createValidEvent({
      title: 'Valid Title',
      city: '', // Invalid
      key_information: 'Valid Info',
    });
    const result = validateEventData(input);
    
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.city).toBeDefined();
      expect(result.errors.title).toBeUndefined(); // Valid field has no error
    }
  });
});
