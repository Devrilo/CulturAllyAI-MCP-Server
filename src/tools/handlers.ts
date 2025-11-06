/**
 * MCP Tool Handlers for CulturAllyAI Server
 * 
 * Implements execution logic for all 4 tools:
 * - Routes tool calls to appropriate handlers
 * - Validates input parameters with Zod
 * - Delegates business logic to utility modules
 * - Formats responses for MCP SDK
 * - Handles errors gracefully with detailed messages
 */

import { 
  getEventCategories, 
  getAgeCategories 
} from '../utils/categories.js';
import { validateEventData } from '../utils/validators.js';
import { formatEventDate } from '../utils/date-helpers.js';
import type { McpSuccessResponse, McpErrorResponse } from '../utils/formatters.js';
import {
  formatMcpResponse,
  formatMcpError,
} from '../utils/formatters.js';
import { 
  validateEventDataSchema, 
  formatEventDateSchema 
} from './definitions.js';

/**
 * MCP Response union type
 */
type McpResponse = McpSuccessResponse | McpErrorResponse;

/**
 * Routes tool calls to appropriate handlers
 * 
 * Central dispatcher that maps tool names to their execution functions.
 * Provides consistent error handling for unknown tools.
 * 
 * @param name - Tool name from MCP request
 * @param args - Tool arguments (unvalidated)
 * @returns MCP-formatted response with tool result or error
 * 
 * @example
 * ```typescript
 * const result = await handleToolCall('get-event-categories', {});
 * // { content: [{ type: 'text', text: '{"categories":[...]}' }] }
 * 
 * const result = await handleToolCall('unknown-tool', {});
 * // { content: [{ type: 'text', text: '{"error":"Unknown tool: unknown-tool"}' }], isError: true }
 * ```
 */
export async function handleToolCall(
  name: string, 
  args: unknown
): Promise<McpResponse> {
  switch (name) {
    case 'get-event-categories':
      return handleGetEventCategories();
    
    case 'get-age-categories':
      return handleGetAgeCategories();
    
    case 'validate-event-data':
      return handleValidateEventData(args);
    
    case 'format-event-date':
      return handleFormatEventDate(args);
    
    default:
      return formatMcpError(`Unknown tool: ${name}`);
  }
}

/**
 * Handler: get-event-categories
 * 
 * Returns static list of 8 event categories with Polish labels.
 * No parameters required. Zero latency (<1ms).
 * 
 * @returns MCP response with categories array
 */
function handleGetEventCategories(): McpResponse {
  const categories = getEventCategories();
  return formatMcpResponse({ categories });
}

/**
 * Handler: get-age-categories
 * 
 * Returns static list of 7 age categories with Polish labels and age ranges.
 * No parameters required. Zero latency (<1ms).
 * 
 * @returns MCP response with categories array
 */
function handleGetAgeCategories(): McpResponse {
  const categories = getAgeCategories();
  return formatMcpResponse({ categories });
}

/**
 * Handler: validate-event-data
 * 
 * Validates event data using Zod schema from CulturAllyAI.
 * Performs comprehensive validation:
 * - Field lengths (title 1-100, city 1-50, key_information 1-200)
 * - ISO 8601 datetime format
 * - Future date constraint
 * - Enum values for categories
 * - Automatic whitespace trimming
 * 
 * @param args - Tool arguments (unvalidated)
 * @returns MCP response with validation result
 * 
 * @example
 * ```typescript
 * // Success
 * handleValidateEventData({
 *   title: "Koncert",
 *   city: "Warszawa",
 *   event_date: "2025-12-25T19:00:00Z",
 *   category: "koncerty",
 *   age_category: "dorosli",
 *   key_information: "Info"
 * });
 * // { content: [{ type: 'text', text: '{"valid":true,"data":{...}}' }] }
 * 
 * // Error
 * handleValidateEventData({ title: "a".repeat(101), ... });
 * // { content: [{ type: 'text', text: '{"valid":false,"errors":{...}}' }] }
 * ```
 */
function handleValidateEventData(args: unknown): McpResponse {
  try {
    // Step 1: Validate input structure with Zod
    const input = validateEventDataSchema.parse(args);
    
    // Step 2: Validate event data with business rules
    // Cast to any to bypass type mismatch - validateEventData will perform proper validation
    const result = validateEventData(input as any);
    
    return formatMcpResponse(result);
  } catch (error) {
    if (error instanceof Error) {
      return formatMcpError(error.message, { tool: 'validate-event-data' });
    }
    return formatMcpError('Validation failed', { tool: 'validate-event-data' });
  }
}

/**
 * Handler: format-event-date
 * 
 * Converts ISO 8601 datetime to YYYY-MM-DD format.
 * Validates input format and returns formatted date or error.
 * 
 * @param args - Tool arguments (unvalidated)
 * @returns MCP response with formatted date or error
 * 
 * @example
 * ```typescript
 * // Success
 * handleFormatEventDate({ date: "2025-12-25T19:00:00Z" });
 * // { content: [{ type: 'text', text: '{"formatted":"2025-12-25","original":"2025-12-25T19:00:00Z"}' }] }
 * 
 * // Error
 * handleFormatEventDate({ date: "invalid" });
 * // { content: [{ type: 'text', text: '{"error":"Invalid date format",...}' }] }
 * ```
 */
function handleFormatEventDate(args: unknown): McpResponse {
  try {
    // Step 1: Validate input structure with Zod
    const input = formatEventDateSchema.parse(args);
    
    // Step 2: Format date with validation
    const result = formatEventDate(input.date);
    
    return formatMcpResponse(result);
  } catch (error) {
    if (error instanceof Error) {
      return formatMcpError(error.message, { tool: 'format-event-date' });
    }
    return formatMcpError('Date formatting failed', { tool: 'format-event-date' });
  }
}
