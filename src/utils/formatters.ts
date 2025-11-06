/**
 * MCP response formatters
 * 
 * Ensures all tool responses follow the MCP SDK structure requirement:
 * { content: [{ type: 'text', text: string }] }
 * 
 * This module centralizes response formatting to maintain consistency
 * across all MCP tools and simplify future changes to response structure.
 */

/**
 * MCP content item structure
 */
interface McpContentItem {
  type: 'text';
  text: string;
}

/**
 * MCP response structure for successful operations
 */
export interface McpSuccessResponse {
  content: McpContentItem[];
}

/**
 * MCP response structure for error operations
 */
export interface McpErrorResponse {
  content: McpContentItem[];
  isError: true;
}

/**
 * Formats successful tool response for MCP SDK
 * 
 * Wraps the data in the required MCP structure with JSON stringification
 * and pretty printing for better readability in AI assistants.
 * 
 * @param data - Response data (will be JSON stringified)
 * @returns MCP-formatted response object
 * 
 * @example
 * ```typescript
 * const result = { categories: [...] };
 * return formatMcpResponse(result);
 * // {
 * //   content: [{
 * //     type: 'text',
 * //     text: '{\n  "categories": [...]\n}'
 * //   }]
 * // }
 * ```
 */
export function formatMcpResponse(data: unknown): McpSuccessResponse {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

/**
 * Formats error response for MCP SDK
 * 
 * Wraps the error in the required MCP structure with isError flag set to true.
 * Includes optional details for debugging and context.
 * 
 * @param message - Error message
 * @param details - Optional error details (e.g., tool name, validation errors)
 * @returns MCP-formatted error response
 * 
 * @example
 * ```typescript
 * return formatMcpError('Validation failed', { 
 *   tool: 'validate-event-data',
 *   field: 'title' 
 * });
 * // {
 * //   content: [{
 * //     type: 'text',
 * //     text: '{\n  "error": "Validation failed",\n  "tool": "validate-event-data",\n  "field": "title"\n}'
 * //   }],
 * //   isError: true
 * // }
 * ```
 */
export function formatMcpError(
  message: string,
  details?: Record<string, unknown>
): McpErrorResponse {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            error: message,
            ...details,
          },
          null,
          2
        ),
      },
    ],
    isError: true,
  };
}
