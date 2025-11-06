/**
 * Cloudflare Workers entry point for MCP server
 * Provides REST API endpoints for tool execution
 * Note: Full MCP protocol with SSE is not supported on Cloudflare Workers
 * This provides a simplified HTTP API for accessing the same functionality
 */

import { toolDefinitions } from './tools/definitions.js';
import { handleToolCall } from './tools/handlers.js';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Cloudflare Workers fetch handler
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(
        JSON.stringify({
          status: 'healthy',
          name: 'culturallyai-mcp-server',
          version: '1.0.0',
          tools: toolDefinitions.length,
        }),
        {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // List all available tools
    if (url.pathname === '/tools' && request.method === 'GET') {
      return new Response(
        JSON.stringify({
          tools: toolDefinitions.map((t) => ({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
          })),
        }),
        {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Execute a specific tool
    if (url.pathname.startsWith('/tools/') && request.method === 'POST') {
      const toolName = url.pathname.split('/')[2];

      if (!toolName) {
        return new Response(JSON.stringify({ error: 'Tool name is required' }), {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
          status: 400,
        });
      }

      try {
        const body = await request.json();
        const result = await handleToolCall(toolName, body);

        return new Response(JSON.stringify(result), {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
          status: 200,
        });
      } catch (error) {
        return new Response(
          JSON.stringify({
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  error: error instanceof Error ? error.message : 'Unknown error',
                }),
              },
            ],
            isError: true,
          }),
          {
            headers: { 'Content-Type': 'application/json', ...corsHeaders },
            status: 500,
          }
        );
      }
    }

    // Root endpoint - API documentation
    if (url.pathname === '/') {
      return new Response(
        JSON.stringify({
          name: 'CulturAllyAI MCP Server',
          version: '1.0.0',
          description:
            'REST API providing MCP tool functionality for CulturAllyAI events',
          note: 'This is a simplified HTTP API. For full MCP protocol with stdio transport, use the Node.js version.',
          endpoints: {
            '/': 'API documentation (this page)',
            '/health': 'Health check',
            '/tools': 'List all available tools (GET)',
            '/tools/{toolName}': 'Execute a tool (POST with JSON body)',
          },
          availableTools: toolDefinitions.map((t) => t.name),
          examples: {
            'get-event-categories': {
              method: 'POST',
              url: '/tools/get-event-categories',
              body: {},
            },
            'get-age-categories': {
              method: 'POST',
              url: '/tools/get-age-categories',
              body: {},
            },
            'validate-event-data': {
              method: 'POST',
              url: '/tools/validate-event-data',
              body: {
                title: 'Koncert',
                city: 'Warszawa',
                event_date: '2025-12-25T19:00:00Z',
                category: 'koncerty',
                age_category: 'dorosli',
                key_information: 'Test',
              },
            },
            'format-event-date': {
              method: 'POST',
              url: '/tools/format-event-date',
              body: {
                date: '2025-12-25T19:00:00Z',
              },
            },
          },
        }),
        {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    return new Response('Not Found', {
      status: 404,
      headers: corsHeaders,
    });
  },
};
