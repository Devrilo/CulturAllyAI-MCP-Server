/**
 * Event validation schemas for CulturAllyAI MCP Server
 * Copied from CulturAllyAI src/lib/validators/events.ts
 * 
 * Provides Zod schemas for validating event data with:
 * - Field length constraints (title 1-100, city 1-50, key_information 1-200)
 * - ISO 8601 datetime format validation
 * - Future date validation (event_date must be today or later)
 * - Enum validation for categories (8 event categories, 7 age categories)
 * - Automatic whitespace trimming
 */

import { z } from 'zod';

/**
 * Event category enum - 8 cultural event types
 */
const eventCategoryEnum = z.enum([
  'koncerty',
  'imprezy',
  'teatr_i_taniec',
  'sztuka_i_wystawy',
  'literatura',
  'kino',
  'festiwale',
  'inne',
], {
  errorMap: () => ({ message: 'Nieprawidłowa kategoria wydarzenia' }),
});

/**
 * Age category enum - 7 age groups
 */
const ageCategoryEnum = z.enum([
  'wszystkie',
  'najmlodsi',
  'dzieci',
  'nastolatkowie',
  'mlodzi_dorosli',
  'dorosli',
  'osoby_starsze',
], {
  errorMap: () => ({ message: 'Nieprawidłowa kategoria wiekowa' }),
});

/**
 * Main event validation schema
 * 
 * Validates all required fields for event creation with comprehensive rules:
 * - title: 1-100 characters, trimmed
 * - city: 1-50 characters, trimmed
 * - event_date: ISO 8601 format, must be today or in the future
 * - category: one of 8 event categories
 * - age_category: one of 7 age categories
 * - key_information: 1-200 characters, trimmed
 */
export const createEventSchema = z.object({
  title: z
    .string()
    .min(1, 'Tytuł jest wymagany')
    .max(100, 'Tytuł nie może przekraczać 100 znaków')
    .trim(),
  city: z
    .string()
    .min(1, 'Miasto jest wymagane')
    .max(50, 'Miasto nie może przekraczać 50 znaków')
    .trim(),
  event_date: z
    .string()
    .datetime({ message: 'Data musi być w formacie ISO 8601' })
    .refine(
      (date: string) => {
        const eventDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return eventDate >= today;
      },
      { message: 'Data wydarzenia nie może być w przeszłości' }
    ),
  category: eventCategoryEnum,
  age_category: ageCategoryEnum,
  key_information: z
    .string()
    .min(1, 'Kluczowe informacje są wymagane')
    .max(200, 'Kluczowe informacje nie mogą przekraczać 200 znaków')
    .trim(),
});

/**
 * Type inferred from createEventSchema
 */
export type EventValidationInput = z.infer<typeof createEventSchema>;

/**
 * Validation result interface - success case
 */
interface ValidationSuccess {
  valid: true;
  data: EventValidationInput;
}

/**
 * Validation result interface - error case
 */
interface ValidationError {
  valid: false;
  errors: Record<string, string[]>;
}

/**
 * Validation result union type
 */
type ValidationResult = ValidationSuccess | ValidationError;

/**
 * Validates event data and returns structured result
 * 
 * Performs comprehensive validation using createEventSchema:
 * - Returns { valid: true, data } with normalized data on success
 * - Returns { valid: false, errors } with field-specific errors on failure
 * - Errors are grouped by field name for easy display
 * 
 * @param input - Event data to validate
 * @returns Validation result with either data or errors
 * 
 * @example
 * ```typescript
 * // Success case
 * const result = validateEventData({
 *   title: "Koncert Chopina",
 *   city: "Warszawa",
 *   event_date: "2025-12-25T19:00:00Z",
 *   category: "koncerty",
 *   age_category: "dorosli",
 *   key_information: "Wieczór muzyki klasycznej"
 * });
 * // { valid: true, data: { title: "Koncert Chopina", ... } }
 * 
 * // Error case
 * const result = validateEventData({
 *   title: "a".repeat(101), // Too long
 *   city: "",
 *   event_date: "2020-01-01T00:00:00Z", // Past date
 *   category: "invalid",
 *   age_category: "dorosli",
 *   key_information: "Info"
 * });
 * // {
 * //   valid: false,
 * //   errors: {
 * //     title: ["Tytuł nie może przekraczać 100 znaków"],
 * //     city: ["Miasto jest wymagane"],
 * //     event_date: ["Data wydarzenia nie może być w przeszłości"],
 * //     category: ["Nieprawidłowa kategoria wydarzenia"]
 * //   }
 * // }
 * ```
 */
export function validateEventData(input: EventValidationInput): ValidationResult {
  try {
    const validatedData = createEventSchema.parse(input);
    return {
      valid: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        errors: error.flatten().fieldErrors as Record<string, string[]>,
      };
    }
    return {
      valid: false,
      errors: {
        _general: ['Nieznany błąd walidacji'],
      },
    };
  }
}
