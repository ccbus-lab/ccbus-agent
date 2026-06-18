#!/usr/bin/env node
/**
 * ccbus-agent MCP server (stdio).
 *
 * The deterministic, model-agnostic core: any MCP-capable LLM can call these
 * tools. Reasoning lives in the .claude agents/skills, NOT here — keep this
 * server pure so the same capability runs identically across models and so
 * routine work costs no LLM tokens.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerTools } from './tools/registerTools.js';

async function main(): Promise<void> {
  const server = new McpServer({
    name: 'ccbus',
    version: '0.1.0',
  });

  registerTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  // stderr is safe; stdout is the JSON-RPC channel.
  process.stderr.write('[ccbus-mcp] ready (stdio)\n');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`[ccbus-mcp] fatal: ${message}\n`);
  process.exit(1);
});
