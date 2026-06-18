/**
 * Tool result helpers. MCP tools return text content; we serialize a JSON
 * payload (bigint-safe) so any LLM can parse it deterministically without
 * re-reasoning over prose.
 */
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/** JSON.stringify replacer that renders bigint as a decimal string. */
function bigintReplacer(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? value.toString() : value;
}

export function ok(data: unknown): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify({ ok: true, data }, bigintReplacer, 2) }],
  };
}

export function fail(message: string, details?: unknown): CallToolResult {
  return {
    isError: true,
    content: [
      { type: 'text', text: JSON.stringify({ ok: false, error: message, details }, bigintReplacer, 2) },
    ],
  };
}

/** Wrap an async tool body, converting thrown errors into a structured failure. */
export async function guard(fn: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await fn();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return fail(message);
  }
}
