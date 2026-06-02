import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { extname, resolve, join, normalize } from 'node:path';
import { config } from './config.js';
import { runWebsitePipeline } from './pipeline.js';
import { twimlMessage } from './whatsapp/twilio.js';
import { logger } from './utils/logger.js';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === 'GET' && url.pathname === '/health') {
      return json(res, 200, { ok: true, service: 'WhatsApp AI Website Generator' });
    }

    if (req.method === 'POST' && url.pathname === '/webhook') {
      const form = new URLSearchParams(await readBody(req));
      const from = form.get('From') || 'unknown';
      const body = form.get('Body') || '';
      const result = await runWebsitePipeline(body, from);
      return send(res, 200, twimlMessage(result.reply), 'text/xml; charset=utf-8');
    }

    if (req.method === 'POST' && url.pathname === '/demo') {
      const payload = JSON.parse(await readBody(req) || '{}');
      const result = await runWebsitePipeline(payload.message || '', payload.user || 'demo-user');
      return json(res, result.ok ? 200 : 422, result);
    }

    if (req.method === 'GET' && url.pathname.startsWith('/sites/')) {
      return serveGeneratedSite(url.pathname, res);
    }

    return json(res, 404, { error: 'Not found' });
  } catch (error) {
    logger.error('Request failed', { error: error.message });
    return json(res, 500, { error: error.message });
  }
});

server.listen(config.port, () => {
  logger.info(`Server running on ${config.appBaseUrl}`);
  logger.info('Health check', { url: `${config.appBaseUrl}/health` });
});

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

function json(res, status, value) {
  return send(res, status, JSON.stringify(value, null, 2), 'application/json; charset=utf-8');
}

function send(res, status, body, contentType) {
  res.writeHead(status, { 'Content-Type': contentType });
  res.end(body);
}

async function serveGeneratedSite(pathname, res) {
  const requested = pathname.replace(/^\/sites\//, '').replace(/\/$/, '/index.html');
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, '');
  const root = resolve(process.cwd(), 'generated-sites');
  const filePath = join(root, safePath);

  if (!filePath.startsWith(root) || !existsSync(filePath)) {
    return json(res, 404, { error: 'Generated site file not found' });
  }

  const ext = extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
}
