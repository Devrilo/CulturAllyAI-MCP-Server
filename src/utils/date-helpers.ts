/**
 * Date formatting utilities for CulturAllyAI MCP Server
 * Copied from CulturAllyAI src/lib/utils/date-helpers.ts
 * 
 * Provides conversion between ISO 8601 datetime format (used in APIs)
 * and YYYY-MM-DD format (used in database).
 */

/**
 * Result of date formatting operation
 */
interface FormatEventDateResult {
  formatted?: string;
  original?: string;
  error?: string;
  details?: string;
}

/**
 * Converts ISO datetime string to date-only format (YYYY-MM-DD)
 * 
 * @param isoDateTime - ISO 8601 datetime string (e.g., "2024-12-25T00:00:00.000Z")
 * @returns Date-only string (e.g., "2024-12-25") or empty string if input is empty
 * 
 * @example
 * ```typescript
 * fromISODateTime("2024-12-25T19:00:00.000Z"); // "2024-12-25"
 * fromISODateTime(""); // ""
 * ```
 */
export function fromISODateTime(isoDateTime: string): string {
  if (!isoDateTime) return '';
  const parts = isoDateTime.split('T');
  return parts[0] ?? '';
}

/**
 * Validates and formats event date for MCP tool
 * 
 * Performs comprehensive validation:
 * - Checks for non-empty string input
 * - Validates ISO 8601 format by parsing as Date
 * - Checks for invalid dates (NaN)
 * - Extracts YYYY-MM-DD portion
 * 
 * @param date - ISO 8601 datetime string
 * @returns Object with formatted date or error details
 * 
 * @example
 * ```typescript
 * // Success case
 * formatEventDate("2025-12-25T19:00:00Z");
 * // { formatted: "2025-12-25", original: "2025-12-25T19:00:00Z" }
 * 
 * // Error case - invalid format
 * formatEventDate("invalid");
 * // { error: "Invalid date format", details: "Expected ISO 8601 string..." }
 * 
 * // Error case - empty string
 * formatEventDate("");
 * // { error: "Invalid date format", details: "Date must be a non-empty string" }
 * ```
 */
export function formatEventDate(date: string): FormatEventDateResult {
  try {
    // Validate ISO 8601 format
    if (!date || typeof date !== 'string') {
      return {
        error: 'Invalid date format',
        details: 'Date must be a non-empty string',
      };
    }

    // Try to parse as Date
    const parsedDate = new Date(date);
    
    // Check if valid date
    if (isNaN(parsedDate.getTime())) {
      return {
        error: 'Invalid date format',
        details: 'Expected ISO 8601 string (e.g., 2025-12-25T19:00:00Z)',
      };
    }

    // Format to YYYY-MM-DD
    const formatted = fromISODateTime(date);

    return {
      formatted,
      original: date,
    };
  } catch (error) {
    return {
      error: 'Date formatting failed',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
