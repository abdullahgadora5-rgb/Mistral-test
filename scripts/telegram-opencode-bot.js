#!/usr/bin/env node
'use strict';

const DEFAULT_OPENCODE_SERVER_URL = 'http://127.0.0.1:4096';
const DEFAULT_TELEGRAM_API_ROOT = 'https://api.telegram.org';
const TELEGRAM_TEXT_LIMIT = 4096;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

function requiredEnv(env, name) {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

function positiveNumber(value, fallback, name) {
  const parsed = value === undefined ? fallback : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive number`);
  }
  return parsed;
}

function parseAllowedChatIds(value) {
  const ids = value.split(',').map((id) => id.trim()).filter(Boolean);
  if (!ids.length || ids.some((id) => !/^-?\d+$/.test(id))) {
    throw new Error('TELEGRAM_ALLOWED_CHAT_IDS must be a comma-separated list of chat IDs');
  }
  return new Set(ids);
}

function loadConfig(env = process.env) {
  const opencodeLocationDirectory = env.OPENCODE_LOCATION_DIRECTORY?.trim() || null;
  if (opencodeLocationDirectory && !opencodeLocationDirectory.startsWith('/')) {
    throw new Error('OPENCODE_LOCATION_DIRECTORY must be an absolute path');
  }
  return {
    telegramToken: requiredEnv(env, 'TELEGRAM_BOT_TOKEN'),
    allowedChatIds: parseAllowedChatIds(requiredEnv(env, 'TELEGRAM_ALLOWED_CHAT_IDS')),
    opencodeServerUrl: (env.OPENCODE_SERVER_URL || DEFAULT_OPENCODE_SERVER_URL).replace(/\/+$/, ''),
    opencodeUsername: env.OPENCODE_USERNAME?.trim() || 'opencode',
    opencodePassword: requiredEnv(env, 'OPENCODE_PASSWORD'),
    opencodeLocationDirectory,
    opencodeTimeoutMs: positiveNumber(env.OPENCODE_TIMEOUT_MS, 300000, 'OPENCODE_TIMEOUT_MS'),
    telegramPollTimeoutSeconds: positiveNumber(env.TELEGRAM_POLL_TIMEOUT_SECONDS, 50, 'TELEGRAM_POLL_TIMEOUT_SECONDS')
  };
}

async function requestJson(url, { method = 'GET', body, headers = {}, timeoutMs = 30000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });
    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }
    if (!response.ok) {
      const detail = payload?.description || payload?.error?.message || payload?.message;
      throw new HttpError(response.status, `HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
    }
    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs} ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function extractAssistantReply(message) {
  if (!message) {
    return 'OpenCode returned no response.';
  }
  if (message.error?.message) {
    throw new Error(message.error.message);
  }
  const text = (message.content || [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n')
    .trim();
  if (text) {
    return text;
  }
  if (message.finish === 'error') {
    throw new Error('OpenCode could not complete the request');
  }
  return 'OpenCode returned an empty response.';
}

function splitTelegramMessage(text) {
  const chunks = [];
  for (let index = 0; index < text.length; index += TELEGRAM_TEXT_LIMIT) {
    chunks.push(text.slice(index, index + TELEGRAM_TEXT_LIMIT));
  }
  return chunks.length ? chunks : [''];
}

class OpenCodeClient {
  constructor(config) {
    this.baseUrl = config.opencodeServerUrl;
    this.locationDirectory = config.opencodeLocationDirectory;
    this.timeoutMs = config.opencodeTimeoutMs;
    this.authorization = `Basic ${Buffer.from(`${config.opencodeUsername}:${config.opencodePassword}`).toString('base64')}`;
  }

  async request(path, options = {}) {
    return requestJson(new URL(path, this.baseUrl), {
      ...options,
      headers: { Authorization: this.authorization, ...options.headers },
      timeoutMs: options.timeoutMs ?? this.timeoutMs
    });
  }

  async createSession(chatId) {
    const body = { title: `Telegram chat ${chatId}` };
    if (this.locationDirectory) {
      body.location = { directory: this.locationDirectory };
    }
    const result = await this.request('/api/session', { method: 'POST', body });
    if (!result?.data?.id) {
      throw new Error('OpenCode did not return a session ID');
    }
    return result.data.id;
  }

  async ask(sessionId, text) {
    const encodedSessionId = encodeURIComponent(sessionId);
    await this.request(`/api/session/${encodedSessionId}/prompt`, {
      method: 'POST',
      body: { text }
    });
    await this.request(`/api/experimental/session/${encodedSessionId}/wait`, { method: 'POST' });
    const result = await this.request(`/api/session/${encodedSessionId}/message?type=assistant&order=desc&limit=1`);
    return extractAssistantReply(result?.data?.[0]);
  }
}

class TelegramClient {
  constructor(token, apiRoot = DEFAULT_TELEGRAM_API_ROOT) {
    this.apiRoot = `${apiRoot.replace(/\/+$/, '')}/bot${token}`;
  }

  async request(path, options = {}) {
    const result = await requestJson(`${this.apiRoot}${path}`, options);
    if (result?.ok === false) {
      throw new HttpError(result.error_code || 500, result.description || 'Telegram API error');
    }
    return result;
  }

  async getUpdates(offset, timeoutSeconds) {
    const query = new URLSearchParams({
      offset: String(offset),
      timeout: String(timeoutSeconds),
      allowed_updates: JSON.stringify(['message'])
    });
    const result = await this.request(`/getUpdates?${query}`, {
      timeoutMs: (timeoutSeconds + 20) * 1000
    });
    return result?.result || [];
  }

  async sendMessage(chatId, text) {
    for (const chunk of splitTelegramMessage(text)) {
      await this.request('/sendMessage', {
        method: 'POST',
        body: { chat_id: chatId, text: chunk }
      });
    }
  }
}

class TelegramOpenCodeBot {
  constructor(config, clients = {}) {
    this.config = config;
    this.opencode = clients.opencode || new OpenCodeClient(config);
    this.telegram = clients.telegram || new TelegramClient(config.telegramToken);
    this.sessions = new Map();
    this.offset = 0;
    this.stopped = false;
  }

  async run() {
    console.log(`Watching ${this.config.allowedChatIds.size} allowed Telegram chat(s); OpenCode server: ${this.config.opencodeServerUrl}`);
    while (!this.stopped) {
      let updates;
      try {
        updates = await this.telegram.getUpdates(this.offset, this.config.telegramPollTimeoutSeconds);
      } catch (error) {
        if (error.status === 401 || error.status === 404) {
          throw error;
        }
        console.error(`Telegram polling failed: ${error.message}`);
        await new Promise((resolve) => setTimeout(resolve, 5000));
        continue;
      }
      for (const update of updates) {
        this.offset = Math.max(this.offset, update.update_id + 1);
        try {
          await this.handleUpdate(update);
        } catch (error) {
          console.error(`Telegram update failed: ${error.message}`);
        }
      }
    }
  }

  async handleUpdate(update) {
    const message = update.message;
    if (!message?.text) {
      return;
    }
    const chatId = String(message.chat.id);
    if (!this.config.allowedChatIds.has(chatId)) {
      return;
    }
    const text = message.text.trim();
    if (!text) {
      return;
    }
    if (text === '/start' || text === '/help') {
      await this.telegram.sendMessage(chatId, 'Send a message to chat with OpenCode. Use /new to start a fresh session.');
      return;
    }
    if (text === '/new') {
      this.sessions.delete(chatId);
      await this.telegram.sendMessage(chatId, 'The next message will start a new OpenCode session.');
      return;
    }

    let reply;
    try {
      let sessionId = this.sessions.get(chatId);
      if (!sessionId) {
        sessionId = await this.opencode.createSession(chatId);
        this.sessions.set(chatId, sessionId);
      }
      reply = await this.opencode.ask(sessionId, text);
    } catch (error) {
      if (error.status === 404) {
        this.sessions.delete(chatId);
      }
      console.error(`OpenCode request failed for chat ${chatId}: ${error.message}`);
      await this.telegram.sendMessage(chatId, `OpenCode error: ${error.message}`)
        .catch((sendError) => console.error(`Telegram error: ${sendError.message}`));
      return;
    }
    await this.telegram.sendMessage(chatId, reply);
  }

  stop() {
    this.stopped = true;
  }
}

async function main() {
  const config = loadConfig();
  const bot = new TelegramOpenCodeBot(config);
  process.once('SIGINT', () => bot.stop());
  process.once('SIGTERM', () => bot.stop());
  await bot.run();
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = {
  HttpError,
  OpenCodeClient,
  TelegramClient,
  TelegramOpenCodeBot,
  extractAssistantReply,
  loadConfig,
  splitTelegramMessage
};
