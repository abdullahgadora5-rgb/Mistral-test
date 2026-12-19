'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {
  OpenCodeClient,
  TelegramClient,
  TelegramOpenCodeBot,
  extractAssistantReply,
  splitTelegramMessage
} = require('./telegram-opencode-bot.js');

function makeConfig(overrides = {}) {
  return {
    telegramToken: 'test-token',
    allowedChatIds: new Set(['123']),
    opencodeServerUrl: 'http://127.0.0.1:4096',
    opencodeUsername: 'opencode',
    opencodePassword: 'test-only',
    opencodeLocationDirectory: null,
    opencodeTimeoutMs: 2000,
    telegramPollTimeoutSeconds: 1,
    ...overrides
  };
}

async function readBody(request) {
  let text = '';
  for await (const chunk of request) {
    text += chunk;
  }
  return text ? JSON.parse(text) : null;
}

async function withServer(handler, callback) {
  const server = http.createServer(handler);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    await callback(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('extractAssistantReply joins text parts and surfaces errors', () => {
  const message = {
    content: [
      { type: 'text', text: 'Hello' },
      { type: 'reasoning', text: 'not shown' },
      { type: 'text', text: 'world' }
    ]
  };
  assert.equal(extractAssistantReply(message), 'Hello\nworld');
  assert.throws(() => extractAssistantReply({ error: { message: 'Provider unavailable' } }), /Provider unavailable/);
});

test('splitTelegramMessage preserves text within Telegram limits', () => {
  const text = 'x'.repeat(9000);
  const chunks = splitTelegramMessage(text);
  assert.deepEqual(chunks.map((chunk) => chunk.length), [4096, 4096, 808]);
  assert.equal(chunks.join(''), text);
});

test('OpenCodeClient creates a session and reads the assistant reply', async () => {
  const requests = [];
  await withServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const body = await readBody(request);
    requests.push({ method: request.method, path: url.pathname, query: url.search, body, authorization: request.headers.authorization });
    response.setHeader('Content-Type', 'application/json');
    if (request.method === 'POST' && url.pathname === '/api/session') {
      response.end(JSON.stringify({ data: { id: 'ses_test' } }));
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/session/ses_test/prompt') {
      response.end(JSON.stringify({ data: { id: 'msg_user' } }));
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/experimental/session/ses_test/wait') {
      response.writeHead(204);
      response.end();
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/session/ses_test/message') {
      response.end(JSON.stringify({ data: [{ type: 'assistant', content: [{ type: 'text', text: 'Hello from OpenCode' }] }], cursor: {} }));
      return;
    }
    response.writeHead(404);
    response.end(JSON.stringify({ error: { message: 'Not found' } }));
  }, async (baseUrl) => {
    const client = new OpenCodeClient(makeConfig({ opencodeServerUrl: baseUrl }));
    const sessionId = await client.createSession('123');
    const reply = await client.ask(sessionId, 'Hello');
    assert.equal(sessionId, 'ses_test');
    assert.equal(reply, 'Hello from OpenCode');
  });

  assert.deepEqual(requests.map((request) => request.path), [
    '/api/session',
    '/api/session/ses_test/prompt',
    '/api/experimental/session/ses_test/wait',
    '/api/session/ses_test/message'
  ]);
  assert.equal(requests[1].body.text, 'Hello');
  assert.equal(requests[3].query, '?type=assistant&order=desc&limit=1');
  const expectedAuthorization = `Basic ${Buffer.from('opencode:test-only').toString('base64')}`;
  assert.ok(requests.every((request) => request.authorization === expectedAuthorization));
});

test('TelegramClient uses long polling and sends messages', async () => {
  const sent = [];
  await withServer(async (request, response) => {
    response.setHeader('Content-Type', 'application/json');
    if (request.url.startsWith('/bottest-token/getUpdates?')) {
      response.end(JSON.stringify({ ok: true, result: [{ update_id: 10 }] }));
      return;
    }
    if (request.url === '/bottest-token/sendMessage') {
      sent.push(await readBody(request));
      response.end(JSON.stringify({ ok: true, result: {} }));
      return;
    }
    response.writeHead(404);
    response.end(JSON.stringify({ ok: false, description: 'Not found' }));
  }, async (baseUrl) => {
    const client = new TelegramClient('test-token', baseUrl);
    assert.deepEqual(await client.getUpdates(0, 1), [{ update_id: 10 }]);
    await client.sendMessage('123', 'Hello');
  });
  assert.deepEqual(sent, [{ chat_id: '123', text: 'Hello' }]);
});

test('TelegramOpenCodeBot reuses sessions and ignores unauthorized chats', async () => {
  const sent = [];
  const prompts = [];
  let sessionCreations = 0;
  const bot = new TelegramOpenCodeBot(makeConfig(), {
    opencode: {
      createSession: async () => {
        sessionCreations += 1;
        return 'ses_test';
      },
      ask: async (sessionId, text) => {
        prompts.push({ sessionId, text });
        return 'Reply';
      }
    },
    telegram: {
      sendMessage: async (chatId, text) => sent.push({ chatId, text })
    }
  });

  await bot.handleUpdate({ message: { text: 'Hello', chat: { id: 123 } } });
  await bot.handleUpdate({ message: { text: 'Again', chat: { id: 123 } } });
  await bot.handleUpdate({ message: { text: 'Hello', chat: { id: 999 } } });

  assert.equal(sessionCreations, 1);
  assert.deepEqual(prompts, [
    { sessionId: 'ses_test', text: 'Hello' },
    { sessionId: 'ses_test', text: 'Again' }
  ]);
  assert.deepEqual(sent, [
    { chatId: '123', text: 'Reply' },
    { chatId: '123', text: 'Reply' }
  ]);
});
