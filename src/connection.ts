import { realpathSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stringify } from 'smol-toml';

// Resolve this exact distribution so PATH cannot silently select an older CLI.
export function connection(root: string, format: string, readOnly = false) {
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory())
    throw new Error('Choose an existing project directory with --cwd.');
  const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
  const args = [cli, 'mcp', ...(readOnly ? ['--read-only'] : []), '--cwd', realpathSync(root)];
  const server = { command: process.execPath, args };
  if (format === 'json') return JSON.stringify({ mcpServers: { 'fast-anything': server } }, null, 2);
  if (format === 'toml') return stringify({ mcp_servers: { 'fast-anything': server } }).trimEnd();
  throw new Error('Choose --config json or --config toml.');
}
