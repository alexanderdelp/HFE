// npm run serve: kleiner Server zum Ausprobieren am eigenen Rechner.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { WURZEL } from './laden.mjs';
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.yaml': 'text/yaml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const port = Number(process.env.PORT || 8080);
createServer(async (q, a) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html');
  try {
    const d = await readFile(join(WURZEL, p));
    a.writeHead(200, { 'content-type': (typ[extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' }).end(d);
  } catch { a.writeHead(404).end('nicht gefunden'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
