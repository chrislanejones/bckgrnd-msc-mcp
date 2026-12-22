import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerProjects } from './projects.js';
import { registerTools } from './tools.js';
import { registerPreview } from './preview.js';
import { registerVideo } from './video.js';
import { registerPresets } from './presets.js';
import { registerDoctor } from './doctor.js';
import { registerBeatMap } from './beats.js';
import { registerArrangements } from './arrangements.js';
import { registerStems } from './stems.js';

export const VERSION = (
  JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }
).version;

export function createServer(): McpServer {
  const server = new McpServer({ name: 'bckgrnd-msc', version: VERSION });
  registerTools(server);
  registerProjects(server);
  registerPreview(server);
  registerVideo(server);
  registerPresets(server);
  registerDoctor(server);
  registerBeatMap(server);
  registerArrangements(server);
  registerStems(server);
  return server;
}
