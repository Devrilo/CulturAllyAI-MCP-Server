/**
 * Unit Tests for Category Utilities
 * 
 * Tests static data providers for event and age categories.
 * These functions return hardcoded data, so tests verify:
 * - Data structure correctness
 * - Expected number of items
 * - Presence of required fields
 * - Data immutability (returns new array each time)
 */

import { describe, it, expect } from 'vitest';
import { getEventCategories, getAgeCategories } from '../utils/categories.js';

describe('getEventCategories', () => {
  it('should return array of 8 event categories', () => {
    const categories = getEventCategories();
    
    expect(categories).toBeInstanceOf(Array);
    expect(categories).toHaveLength(8);
  });

  it('should return categories with required fields (value and label)', () => {
    const categories = getEventCategories();
    
    categories.forEach((category) => {
      expect(category).toHaveProperty('value');
      expect(category).toHaveProperty('label');
      expect(typeof category.value).toBe('string');
      expect(typeof category.label).toBe('string');
      expect(category.value.length).toBeGreaterThan(0);
      expect(category.label.length).toBeGreaterThan(0);
    });
  });

  it('should include expected category values', () => {
    const categories = getEventCategories();
    const ids = categories.map((c) => c.value);
    
    expect(ids).toContain('koncerty');
    expect(ids).toContain('imprezy');
    expect(ids).toContain('teatr_i_taniec');
    expect(ids).toContain('sztuka_i_wystawy');
    expect(ids).toContain('literatura');
    expect(ids).toContain('kino');
    expect(ids).toContain('festiwale');
    expect(ids).toContain('inne');
  });

  it('should return new array instance each time (immutability)', () => {
    const categories1 = getEventCategories();
    const categories2 = getEventCategories();
    
    expect(categories1).not.toBe(categories2); // Different references
    expect(categories1).toEqual(categories2); // Same content
  });

  it('should have unique category values', () => {
    const categories = getEventCategories();
    const ids = categories.map((c) => c.value);
    const uniqueIds = new Set(ids);
    
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('getAgeCategories', () => {
  it('should return array of 7 age categories', () => {
    const categories = getAgeCategories();
    
    expect(categories).toBeInstanceOf(Array);
    expect(categories).toHaveLength(7);
  });

  it('should return categories with required fields (value and label)', () => {
    const categories = getAgeCategories();
    
    categories.forEach((category) => {
      expect(category).toHaveProperty('value');
      expect(category).toHaveProperty('label');
      expect(typeof category.value).toBe('string');
      expect(typeof category.label).toBe('string');
      expect(category.value.length).toBeGreaterThan(0);
      expect(category.label.length).toBeGreaterThan(0);
    });
  });

  it('should include expected age category values', () => {
    const categories = getAgeCategories();
    const ids = categories.map((c) => c.value);
    
    expect(ids).toContain('wszystkie');
    expect(ids).toContain('najmlodsi');
    expect(ids).toContain('dzieci');
    expect(ids).toContain('nastolatkowie');
    expect(ids).toContain('mlodzi_dorosli');
    expect(ids).toContain('dorosli');
    expect(ids).toContain('osoby_starsze');
  });

  it('should return new array instance each time (immutability)', () => {
    const categories1 = getAgeCategories();
    const categories2 = getAgeCategories();
    
    expect(categories1).not.toBe(categories2); // Different references
    expect(categories1).toEqual(categories2); // Same content
  });

  it('should have unique age category values', () => {
    const categories = getAgeCategories();
    const ids = categories.map((c) => c.value);
    const uniqueIds = new Set(ids);
    
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have "wszystkie" as first category', () => {
    const categories = getAgeCategories();
    
    expect(categories[0].value).toBe('wszystkie');
  });
});
