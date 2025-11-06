/**
 * Static categories data for CulturAllyAI MCP Server
 * Copied from CulturAllyAI src/lib/services/categories.service.ts
 * 
 * This module provides event and age categories without requiring database access.
 * All data is embedded statically for maximum performance and zero dependencies.
 */

/**
 * Category DTO interface matching CulturAllyAI structure
 */
export interface CategoryDTO {
  value: string;
  label: string;
}

/**
 * Age category labels with Polish translations and age ranges
 */
const AGE_CATEGORY_LABELS: Record<string, string> = {
  wszystkie: "Wszystkie",
  najmlodsi: "Najmłodsi (0-3 lata)",
  dzieci: "Dzieci (4-12 lat)",
  nastolatkowie: "Nastolatkowie (13-17 lat)",
  mlodzi_dorosli: "Młodzi dorośli (18-35 lat)",
  dorosli: "Dorośli (36-64 lata)",
  osoby_starsze: "Osoby starsze (65+ lat)",
};

/**
 * Returns the complete list of age categories with Polish labels
 * 
 * @returns Array of 7 age category DTOs with value and label
 * 
 * @example
 * ```typescript
 * const categories = getAgeCategories();
 * // [
 * //   { value: "wszystkie", label: "Wszystkie" },
 * //   { value: "najmlodsi", label: "Najmłodsi (0-3 lata)" },
 * //   ...
 * // ]
 * ```
 */
export function getAgeCategories(): CategoryDTO[] {
  return Object.entries(AGE_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
}

/**
 * Event category labels with Polish translations
 */
const EVENT_CATEGORY_LABELS: Record<string, string> = {
  koncerty: "Koncerty",
  imprezy: "Imprezy",
  teatr_i_taniec: "Teatr i taniec",
  sztuka_i_wystawy: "Sztuka i wystawy",
  literatura: "Literatura",
  kino: "Kino",
  festiwale: "Festiwale",
  inne: "Inne",
};

/**
 * Returns the complete list of event categories with Polish labels
 * 
 * @returns Array of 8 event category DTOs with value and label
 * 
 * @example
 * ```typescript
 * const categories = getEventCategories();
 * // [
 * //   { value: "koncerty", label: "Koncerty" },
 * //   { value: "imprezy", label: "Imprezy" },
 * //   ...
 * // ]
 * ```
 */
export function getEventCategories(): CategoryDTO[] {
  return Object.entries(EVENT_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
}
