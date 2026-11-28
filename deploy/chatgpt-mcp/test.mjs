import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const token = randomBytes(32).toString('hex');
const url = 'http://127.0.0.1:18081';
const revision = '7fd1a60b01f91b314f59955a4e4d4e80d8edf11d';
const server = fileURLToPath(new URL('./server.mjs', import.meta.url));
test('authenticated Streamable HTTP with real Repomix public fixture', { timeout: 150_000 }, async () => {
  const child = spawn(process.execPath, [server], {
    stdio: 'inherit',
    env: { ...process.env, MCP_BIND: '127.0.0.1', MCP_PORT: '18081', REPOMIX_MCP_TOKEN: token,
      REPOMIX_ALLOWED_REPOSITORIES: 'octocat/Hello-World' },
  });
  try {
    let healthy = false;
    for (let i = 0; i < 100; i++) {
      try { if ((await fetch(url + '/healthz')).ok) { healthy = true; break; } } catch {}
      await delay(100);
    }
    assert.ok(healthy, 'bridge must start');
    const headers = { authorization: 'Bearer ' + token, 'content-type': 'application/json',
      accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' };
    assert.equal((await fetch(url + '/mcp', { method: 'POST' })).status, 401);
    assert.equal((await fetch(url + '/mcp', { method: 'POST', headers: { ...headers, origin: 'https://invalid.example' } })).status, 403);
    assert.equal((await fetch(url + '/mcp', { method: 'POST', headers, body: ' '.repeat(32769) })).status, 413);
    let id = 0;
    async function rpc(method, params, notification = false) {
      const body = { jsonrpc: '2.0', method, params, ...(notification ? {} : { id: ++id }) };
      const response = await fetch(url + '/mcp', { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(110_000) });
      if (notification) { assert.equal(response.status, 202); return; }
      assert.equal(response.status, 200);
      const text = await response.text();
      const payload = response.headers.get('content-type')?.includes('text/event-stream')
        ? JSON.parse(text.split('\n').find((s) => s.startsWith('data: ')).slice(6)) : JSON.parse(text);
      assert.equal(payload.error, undefined, JSON.stringify(payload.error));
      return payload.result;
    }
    const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'bridge-test', version: '1' } });
    assert.equal(init.protocolVersion, '2025-06-18');
    await rpc('notifications/initialized', {}, true);
    const listed = await rpc('tools/list', {});
    assert.deepEqual(listed.tools.map((t) => t.name).sort(), ['pack_repository', 'read_pack', 'search_pack']);
    const call = (name, args) => rpc('tools/call', { name, arguments: args });
    const denied = await call('pack_repository', { repository: 'https://127.0.0.1/', revision });
    assert.equal(denied.isError, true);
    const deniedOther = await call('pack_repository', { repository: 'octocat/Spoon-Knife', revision });
    assert.equal(deniedOther.isError, true);
    const packed = await call('pack_repository', { repository: 'octocat/Hello-World', revision });
    assert.notEqual(packed.isError, true, JSON.stringify(packed));
    const meta = JSON.parse(packed.content[0].text);
    assert.equal(meta.revision, revision);
    assert.ok(meta.bytes > 0);
    const read = await call('read_pack', { outputId: meta.outputId, offset: 0, limit: 12000 });
    assert.match(JSON.parse(read.content[0].text).content, /Hello World/i);
    const search = await call('search_pack', { outputId: meta.outputId, query: 'Hello World' });
    assert.ok(JSON.parse(search.content[0].text).matches.length > 0);
    const missing = await call('read_pack', { outputId: '00000000-0000-4000-8000-000000000000' });
    assert.equal(missing.isError, true);
  } finally { child.kill('SIGTERM'); }
});
