import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { connection } from '../dist/connection.js';
import { helpData } from '../dist/help.js';

test('helpData includes signal cancellation exit code 130', () => {
  const data = helpData();
  assert.equal(data.exitCodes[130], 'cancelled by signal');
});

test('connection config includes --read-only when requested', () => {
  const parsed = JSON.parse(connection(process.cwd(), 'json', true));
  const args = parsed.mcpServers['fast-anything'].args;
  assert.ok(args.includes('--read-only'), `expected --read-only in ${JSON.stringify(args)}`);
});

test('mcp --read-only omits fast_apply and fast_undo tools', async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['dist/cli.js', 'mcp', '--read-only', '--cwd', process.cwd()],
    stderr: 'pipe',
  });
  const client = new Client({ name: 'hardening-test', version: '1.0.0' });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    assert.equal(names.length, 13, `expected 13 read-only/analysis tools, got ${names.length}: ${names.join(', ')}`);
    assert.ok(!names.includes('fast_apply'), 'fast_apply must be omitted in --read-only mode');
    assert.ok(!names.includes('fast_undo'), 'fast_undo must be omitted in --read-only mode');
    assert.ok(names.includes('fast_scan'), 'fast_scan must remain registered');
    assert.ok(names.includes('fast_verify'), 'fast_verify must remain registered');
    assert.ok(names.includes('fast_diff'), 'fast_diff must remain registered');
  } finally {
    await client.close();
  }
});
