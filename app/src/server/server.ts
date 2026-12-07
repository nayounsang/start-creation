import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { registerFlow } from './flow.js';
import { registerUpdate } from './update.js';

const server = new McpServer({ name: 'start-creation', version: '0.1.0' });
registerFlow(server);
registerUpdate(server);
await server.connect(new StdioServerTransport());
