/**
 * MCP Tool Definitions for CulturAllyAI Server
 * 
 * Defines 4 read-only tools:
 * 1. get-event-categories - Returns 8 cultural event categories
 * 2. get-age-categories - Returns 7 age categories with ranges
 * 3. validate-event-data - Validates event data with comprehensive rules
 * 4. format-event-date - Converts ISO 8601 to YYYY-MM-DD format
 * 
 * Each tool includes:
 * - name: Unique tool identifier
 * - description: Polish description for AI assistants
 * - inputSchema: JSON Schema for parameter validation (MCP SDK format)
 */

import { z } from 'zod';

/**
 * Tool definition interface compatible with MCP SDK
 */
interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required: string[];
  };
}

/**
 * Array of all tool definitions for registration with MCP server
 */
export const toolDefinitions: ToolDefinition[] = [
  {
    name: 'get-event-categories',
    description: 'Zwraca listę dostępnych kategorii wydarzeń kulturalnych z polskimi etykietami (8 kategorii: koncerty, imprezy, teatr i taniec, sztuka i wystawy, literatura, kino, festiwale, inne)',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'get-age-categories',
    description: 'Zwraca listę dostępnych kategorii wiekowych z polskimi etykietami i zakresami wieku (7 kategorii: wszystkie, najmłodsi 0-3, dzieci 4-12, nastolatkowie 13-17, młodzi dorośli 18-35, dorośli 36-64, osoby starsze 65+)',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'validate-event-data',
    description: 'Waliduje dane wydarzenia kulturalnego przed utworzeniem/zapisem. Sprawdza wymagane pola, długości stringów (tytuł 1-100, miasto 1-50, kluczowe info 1-200 znaków), format daty ISO 8601, wartości kategorii i age_category z enum. Zwraca valid:true z znormalizowanymi danymi lub valid:false z szczegółowymi błędami per pole.',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Tytuł wydarzenia (1-100 znaków)',
        },
        city: {
          type: 'string',
          description: 'Miasto wydarzenia (1-50 znaków)',
        },
        event_date: {
          type: 'string',
          description: 'Data wydarzenia w formacie ISO 8601 (np. 2025-12-25T19:00:00Z), musi być dzisiaj lub w przyszłości',
        },
        category: {
          type: 'string',
          description: 'Kategoria wydarzenia: koncerty|imprezy|teatr_i_taniec|sztuka_i_wystawy|literatura|kino|festiwale|inne',
        },
        age_category: {
          type: 'string',
          description: 'Kategoria wiekowa: wszystkie|najmlodsi|dzieci|nastolatkowie|mlodzi_dorosli|dorosli|osoby_starsze',
        },
        key_information: {
          type: 'string',
          description: 'Kluczowe informacje o wydarzeniu (1-200 znaków)',
        },
      },
      required: ['title', 'city', 'event_date', 'category', 'age_category', 'key_information'],
    },
  },
  {
    name: 'format-event-date',
    description: 'Konwertuje datę ISO 8601 (np. 2025-12-25T19:00:00Z) na format YYYY-MM-DD używany w bazie danych. Waliduje format wejściowy i zwraca sformatowaną datę lub błąd.',
    inputSchema: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description: 'Data w formacie ISO 8601 (np. 2025-12-25T19:00:00Z)',
        },
      },
      required: ['date'],
    },
  },
];

/**
 * Zod schema for validate-event-data tool input
 * Used for type-safe parameter validation in handlers
 */
export const validateEventDataSchema = z.object({
  title: z.string(),
  city: z.string(),
  event_date: z.string(),
  category: z.string(),
  age_category: z.string(),
  key_information: z.string(),
});

/**
 * Zod schema for format-event-date tool input
 * Used for type-safe parameter validation in handlers
 */
export const formatEventDateSchema = z.object({
  date: z.string(),
});
