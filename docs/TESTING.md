# Testing Guide

Complete guide for testing the CulturAllyAI MCP Server with unit tests and MCP Inspector.

---

## 📋 Table of Contents

- [Unit Testing](#unit-testing)
- [MCP Inspector Testing](#mcp-inspector-testing)
- [Manual Testing with Claude Desktop](#manual-testing-with-claude-desktop)
- [Troubleshooting](#troubleshooting)

---

## 🧪 Unit Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs on file changes)
npm test -- --watch

# Run tests with coverage report
npm test -- --coverage

# Run specific test file
npm test -- categories.test.ts

# Run tests matching pattern
npm test -- --grep "validate"
```

### Test Structure

All test files are located in `src/__tests__/`:

```
src/__tests__/
├── setup.ts              # Vitest configuration
├── categories.test.ts    # Category utilities (11 tests)
├── formatters.test.ts    # MCP response formatting (19 tests)
├── date-helpers.test.ts  # Date conversion (26 tests)
├── validators.test.ts    # Zod validation (30 tests)
└── handlers.test.ts      # Tool handlers (28 tests)
```

### Coverage Requirements

The project enforces minimum coverage thresholds:

| Metric     | Threshold | Current |
|------------|-----------|---------|
| Statements | 80%       | 93.65%  |
| Branches   | 70%       | 73.91%  |
| Functions  | 80%       | 100%    |
| Lines      | 80%       | 93.33%  |

### Writing New Tests

Example test structure:

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from '../path/to/module.js';

describe('myFunction', () => {
  it('should handle valid input', () => {
    const result = myFunction('valid-input');
    expect(result).toBe('expected-output');
  });

  it('should throw error for invalid input', () => {
    expect(() => myFunction('invalid')).toThrow('Error message');
  });
});
```

---

## 🔍 MCP Inspector Testing

MCP Inspector is an interactive tool for testing MCP servers in a browser.

### Installation

```bash
# Install globally (one-time)
npm install -g @modelcontextprotocol/inspector

# Or use npx (no installation needed)
npx @modelcontextprotocol/inspector
```

### Starting the Inspector

1. **Build your server first:**
   ```bash
   npm run build
   ```

2. **Start the inspector:**
   ```bash
   npx @modelcontextprotocol/inspector node dist/index.js
   ```

3. **Open browser:**
   - The inspector automatically opens at `http://localhost:5173`
   - If not, navigate manually to the URL shown in terminal

### Inspector Interface

The MCP Inspector provides:

#### 1. **Server Info Panel**
- Server name: `culturallyai-mcp-server`
- Version: `1.0.0`
- Connected status indicator

#### 2. **Tools List**
Shows all 4 available tools:
- `get-event-categories`
- `get-age-categories`
- `validate-event-data`
- `format-event-date`

#### 3. **Tool Testing Panel**
For each tool, you can:
- View tool description
- See parameter schema (JSON Schema)
- Input test parameters
- Execute the tool
- View response

#### 4. **Request/Response Inspector**
- View raw JSON-RPC requests
- Inspect MCP protocol messages
- Debug communication issues

---

## 📝 Testing Each Tool

### Tool 1: get-event-categories

**Purpose:** Returns list of 8 event categories

**Parameters:** None (empty object `{}`)

**Steps in Inspector:**

1. Select "get-event-categories" from tools list
2. Leave parameters empty (or enter `{}`)
3. Click "Execute Tool"
4. Verify response contains 8 categories

**Expected Response:**
```json
{
  "categories": [
    { "value": "koncerty", "label": "Koncerty" },
    { "value": "imprezy", "label": "Imprezy" },
    { "value": "teatr_i_taniec", "label": "Teatr i taniec" },
    { "value": "sztuka_i_wystawy", "label": "Sztuka i wystawy" },
    { "value": "literatura", "label": "Literatura" },
    { "value": "kino", "label": "Kino" },
    { "value": "festiwale", "label": "Festiwale" },
    { "value": "inne", "label": "Inne" }
  ]
}
```

**Test Cases:**
- ✅ Empty parameters
- ✅ Extra parameters (should be ignored)

---

### Tool 2: get-age-categories

**Purpose:** Returns list of 7 age categories

**Parameters:** None (empty object `{}`)

**Steps in Inspector:**

1. Select "get-age-categories" from tools list
2. Leave parameters empty
3. Click "Execute Tool"
4. Verify response contains 7 categories
5. Verify "wszystkie" is first category

**Expected Response:**
```json
{
  "categories": [
    { "value": "wszystkie", "label": "Wszystkie" },
    { "value": "najmlodsi", "label": "Najmłodsi (0-3 lata)" },
    { "value": "dzieci", "label": "Dzieci (4-12 lat)" },
    { "value": "nastolatkowie", "label": "Nastolatkowie (13-17 lat)" },
    { "value": "mlodzi_dorosli", "label": "Młodzi dorośli (18-35 lat)" },
    { "value": "dorosli", "label": "Dorośli (36-64 lata)" },
    { "value": "osoby_starsze", "label": "Osoby starsze (65+ lat)" }
  ]
}
```

**Test Cases:**
- ✅ Empty parameters
- ✅ Verify order (wszystkie first)

---

### Tool 3: validate-event-data

**Purpose:** Validates event data with comprehensive business rules

**Parameters:** (all required)
```json
{
  "title": "string (1-100 chars)",
  "city": "string (1-50 chars)",
  "event_date": "ISO 8601 datetime (today or future)",
  "category": "one of 8 event categories",
  "age_category": "one of 7 age categories",
  "key_information": "string (1-200 chars)"
}
```

#### Test Case 1: Valid Event Data

**Input:**
```json
{
  "title": "Koncert Chopina",
  "city": "Warszawa",
  "event_date": "2025-12-25T19:00:00Z",
  "category": "koncerty",
  "age_category": "dorosli",
  "key_information": "Wieczór muzyki klasycznej w Filharmonii Narodowej"
}
```

**Expected Response:**
```json
{
  "valid": true,
  "data": {
    "title": "Koncert Chopina",
    "city": "Warszawa",
    "event_date": "2025-12-25T19:00:00Z",
    "category": "koncerty",
    "age_category": "dorosli",
    "key_information": "Wieczór muzyki klasycznej w Filharmonii Narodowej"
  }
}
```

#### Test Case 2: Invalid Title (Too Long)

**Input:**
```json
{
  "title": "A very long title that exceeds one hundred characters and should fail validation because it is way too long for our system to handle properly",
  "city": "Warszawa",
  "event_date": "2025-12-25T19:00:00Z",
  "category": "koncerty",
  "age_category": "dorosli",
  "key_information": "Info"
}
```

**Expected Response:**
```json
{
  "valid": false,
  "errors": {
    "title": ["Tytuł nie może przekraczać 100 znaków"]
  }
}
```

#### Test Case 3: Past Date

**Input:**
```json
{
  "title": "Koncert",
  "city": "Warszawa",
  "event_date": "2020-01-01T00:00:00Z",
  "category": "koncerty",
  "age_category": "dorosli",
  "key_information": "Info"
}
```

**Expected Response:**
```json
{
  "valid": false,
  "errors": {
    "event_date": ["Data wydarzenia nie może być w przeszłości"]
  }
}
```

#### Test Case 4: Invalid Category

**Input:**
```json
{
  "title": "Koncert",
  "city": "Warszawa",
  "event_date": "2025-12-25T19:00:00Z",
  "category": "invalid_category",
  "age_category": "dorosli",
  "key_information": "Info"
}
```

**Expected Response:**
```json
{
  "valid": false,
  "errors": {
    "category": ["Nieprawidłowa kategoria wydarzenia"]
  }
}
```

#### Test Case 5: Multiple Errors

**Input:**
```json
{
  "title": "",
  "city": "Very long city name that exceeds fifty characters limit",
  "event_date": "invalid-date",
  "category": "koncerty",
  "age_category": "dorosli",
  "key_information": ""
}
```

**Expected Response:**
```json
{
  "valid": false,
  "errors": {
    "title": ["Tytuł jest wymagany"],
    "city": ["Miasto nie może przekraczać 50 znaków"],
    "event_date": ["Data musi być w formacie ISO 8601"],
    "key_information": ["Kluczowe informacje są wymagane"]
  }
}
```

#### Test Case 6: Whitespace Trimming

**Input:**
```json
{
  "title": "   Koncert   ",
  "city": "   Warszawa   ",
  "event_date": "2025-12-25T19:00:00Z",
  "category": "koncerty",
  "age_category": "dorosli",
  "key_information": "   Info   "
}
```

**Expected Response:**
```json
{
  "valid": true,
  "data": {
    "title": "Koncert",
    "city": "Warszawa",
    "event_date": "2025-12-25T19:00:00Z",
    "category": "koncerty",
    "age_category": "dorosli",
    "key_information": "Info"
  }
}
```

---

### Tool 4: format-event-date

**Purpose:** Converts ISO 8601 datetime to YYYY-MM-DD

**Parameters:**
```json
{
  "date": "ISO 8601 datetime string"
}
```

#### Test Case 1: Valid ISO 8601 Datetime

**Input:**
```json
{
  "date": "2025-12-25T19:00:00Z"
}
```

**Expected Response:**
```json
{
  "formatted": "2025-12-25",
  "original": "2025-12-25T19:00:00Z"
}
```

#### Test Case 2: ISO Datetime with Milliseconds

**Input:**
```json
{
  "date": "2025-12-25T19:00:00.123Z"
}
```

**Expected Response:**
```json
{
  "formatted": "2025-12-25",
  "original": "2025-12-25T19:00:00.123Z"
}
```

#### Test Case 3: YYYY-MM-DD Format (Already Formatted)

**Input:**
```json
{
  "date": "2025-12-25"
}
```

**Expected Response:**
```json
{
  "formatted": "2025-12-25",
  "original": "2025-12-25"
}
```

#### Test Case 4: Invalid Date Format

**Input:**
```json
{
  "date": "invalid-date-string"
}
```

**Expected Response:**
```json
{
  "error": "Invalid date format",
  "details": "Expected ISO 8601 string (e.g., 2025-12-25T19:00:00Z)"
}
```

#### Test Case 5: Empty String

**Input:**
```json
{
  "date": ""
}
```

**Expected Response:**
```json
{
  "error": "Invalid date format",
  "details": "Date must be a non-empty string"
}
```

---

## 🖥️ Manual Testing with Claude Desktop

### Setup

1. **Locate Claude Desktop config:**
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

2. **Add MCP server configuration:**
   ```json
   {
     "mcpServers": {
       "culturallyai": {
         "command": "node",
         "args": ["C:\\absolute\\path\\to\\CulturAllyAI-MCP-Server\\dist\\index.js"]
       }
     }
   }
   ```

3. **Restart Claude Desktop**

### Testing in Claude

1. **Verify tools are loaded:**
   - Look for tool indicator in Claude interface
   - Should show 4 available tools

2. **Test with natural language:**
   ```
   User: "Can you get me the list of event categories?"
   
   Claude will use: get-event-categories
   ```

3. **Test validation:**
   ```
   User: "Can you validate this event data:
   - Title: Koncert Chopina
   - City: Warszawa
   - Date: 2025-12-25T19:00:00Z
   - Category: koncerty
   - Age category: dorosli
   - Key info: Wieczór muzyki klasycznej"
   
   Claude will use: validate-event-data
   ```

4. **Test date formatting:**
   ```
   User: "Format this date: 2025-12-25T19:00:00Z"
   
   Claude will use: format-event-date
   ```

---

## 🐛 Troubleshooting

### Issue: Inspector won't connect

**Symptoms:**
- Inspector shows "Connection failed"
- Server not responding

**Solutions:**
1. Ensure server is built: `npm run build`
2. Check node version: `node --version` (should be 22.14.0+)
3. Verify dist/index.js exists
4. Check for port conflicts (default 5173)
5. Look at server logs in terminal

### Issue: Tool returns error

**Symptoms:**
- `isError: true` in response
- Error message in content

**Solutions:**
1. Check parameter types match JSON Schema
2. Verify all required parameters are provided
3. Check parameter values are within constraints
4. Review error message for specific issue

### Issue: Validation fails unexpectedly

**Symptoms:**
- Valid data returns `valid: false`
- Unexpected error messages

**Solutions:**
1. Check date format (must be ISO 8601)
2. Verify category values match exactly
3. Check field length constraints
4. Ensure date is today or in future
5. Verify no extra whitespace (though it should trim)

### Issue: Coverage below threshold

**Symptoms:**
- `npm test -- --coverage` fails
- Coverage report shows < 80% (statements) or < 70% (branches)

**Solutions:**
1. Add tests for uncovered lines
2. Test error paths (try-catch blocks)
3. Test edge cases (empty strings, null, etc.)
4. Check coverage report: `open coverage/index.html`

### Issue: Tests fail after changes

**Symptoms:**
- Previously passing tests now fail
- Unexpected assertion errors

**Solutions:**
1. Run tests in watch mode: `npm test -- --watch`
2. Check if function signature changed
3. Verify mock data is still valid
4. Update test expectations if behavior changed intentionally
5. Check for timing issues (use vi.useFakeTimers() if needed)

### Issue: Server crashes on startup

**Symptoms:**
- Server exits immediately
- Error in console

**Solutions:**
1. Check TypeScript compilation: `npm run build`
2. Verify all imports have `.js` extension
3. Check for circular dependencies
4. Review index.ts for initialization errors
5. Check Node.js version compatibility

---

## 📊 Test Checklist

Use this checklist when testing the server:

### Unit Tests
- [ ] All 114 tests passing
- [ ] Coverage > 80% statements
- [ ] Coverage > 70% branches
- [ ] Coverage > 80% functions
- [ ] Coverage > 80% lines
- [ ] No TypeScript errors
- [ ] No ESLint warnings

### MCP Inspector
- [ ] Server connects successfully
- [ ] All 4 tools listed
- [ ] get-event-categories returns 8 items
- [ ] get-age-categories returns 7 items
- [ ] validate-event-data accepts valid data
- [ ] validate-event-data rejects invalid data
- [ ] format-event-date converts ISO datetime
- [ ] format-event-date handles errors

### Integration
- [ ] Claude Desktop recognizes server
- [ ] Tools appear in Claude interface
- [ ] Natural language queries work
- [ ] Error messages are helpful
- [ ] Response times are acceptable

---

## 📚 Additional Resources

- **Vitest Documentation**: https://vitest.dev/
- **MCP Inspector Repo**: https://github.com/modelcontextprotocol/inspector
- **MCP Protocol Spec**: https://modelcontextprotocol.io/
- **Zod Documentation**: https://zod.dev/

---

## 🤝 Need Help?

If you encounter issues not covered here:

1. Check server logs in terminal
2. Review test output for specific errors
3. Inspect coverage report: `open coverage/index.html`
4. Use MCP Inspector's request/response debugger
5. Check GitHub issues in MCP SDK repo
