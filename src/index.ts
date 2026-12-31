#!/usr/bin/env node
/**
 * bckgrnd-msc-mcp: the bckgrnd-msc stem machine as an MCP server, over stdio.
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer, VERSION } from './server.js';
import { checkSetup } from './doctor.js';
import { quit } from './paths.js';

async function main(): Promise<void> {
  if (process.argv.includes('--check') || process.argv.includes('doctor')) {
    const result = await checkSetup();
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
    return;
  }
  if (process.argv.includes('--version')) { console.log(VERSION); return; }
  if (process.argv.includes('--help')) {
    console.log('bckgrnd-msc-mcp: stdio MCP server. Use --check (or doctor) to check setup, --version to show version.');
    return;
  }
  for (const [signal, code] of [['SIGTERM', 143], ['SIGINT', 130], ['SIGHUP', 129]] as const) {
    process.on(signal, () => { quit(); process.exit(code); });
  }
  await createServer().connect(new StdioServerTransport());
  // stdout is the protocol channel; anything human-readable goes to stderr.
  console.error(`bckgrnd-msc-mcp ${VERSION} on stdio`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
