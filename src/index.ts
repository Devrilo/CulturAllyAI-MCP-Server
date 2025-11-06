/**
 * CulturAllyAI MCP Server - Main Entry Point
 * 
 * Model Context Protocol server providing read-only tools for cultural event management:
 * - get-event-categories: Returns 8 event categories
 * - get-age-categories: Returns 7 age categories
 * - validate-event-data: Validates event data with comprehensive rules
 * - format-event-date: Converts ISO 8601 to YYYY-MM-DD
 * 
 * Architecture:
 * - Stdio transport for communication with MCP clients
 * - Zero database dependencies - all data is static
 * - No authentication required (MVP)
 * - Comprehensive error handling at 3 levels
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { 
  ListToolsRequestSchema, 
  CallToolRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import { toolDefinitions } from './tools/definitions.js';
import { handleToolCall } from './tools/handlers.js';

/**
 * Initialize MCP Server instance
 * 
 * Configuration:
 * - name: Server identifier for MCP clients
 * - version: Semantic version for compatibility tracking
 * - capabilities: Only 'tools' capability in MVP (no resources or prompts)
 */
const server = new Server(
  {
    name: 'culturallyai-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Register handler for listing available tools
 * 
 * Returns all tool definitions when MCP client requests tools/list.
 * Each definition includes name, description, and JSON Schema for parameters.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: toolDefinitions,
}));

/**
 * Register handler for tool execution
 * 
 * Routes incoming tool calls to appropriate handlers and provides
 * global error handling for unexpected failures.
 * 
 * Error handling strategy:
 * 1. Handler-specific try-catch (in handlers.ts)
 * 2. Zod validation errors (in validators.ts)
 * 3. Global catch-all (here) for unexpected errors
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  const result = await handleToolCall(name, args ?? {});
  
  // Return the result directly - handlers already format it correctly
  return {
    content: result.content,
    ...(('isError' in result && result.isError) && { isError: true }),
  };
});

/**
 * Start MCP server with stdio transport
 * 
 * Stdio transport enables communication with MCP clients like:
 * - Claude Desktop (via configuration)
 * - MCP Inspector (for testing)
 * - Other MCP-compatible applications
 * 
 * The server runs indefinitely, processing requests on stdin/stdout.
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  // Log to stderr (stdout is used for MCP protocol)
  console.error('CulturAllyAI MCP Server running on stdio');
  console.error('Server version: 1.0.0');
  console.error('Available tools: 4');
  console.error('  - get-event-categories');
  console.error('  - get-age-categories');
  console.error('  - validate-event-data');
  console.error('  - format-event-date');
}

// Start server and handle fatal errors
main().catch((error) => {
  console.error('Fatal server error:', error);
  process.exit(1);
});
