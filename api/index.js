// Vercel entry point: hands every request that is not a static file to the same app as `node server.js`.
// State lives in this instance's memory, so reports reset when Vercel starts a new instance.
import { createApp } from '../server.js';

const app = createApp();

export default function handler(req, res) {
  // vercel.json rewrites pass the original path as ?__path=...; restore it before routing.
  const url = new URL(req.url, 'http://localhost');
  const original = url.searchParams.get('__path');
  if (original !== null) {
    url.searchParams.delete('__path');
    const query = url.searchParams.toString();
    req.url = '/' + original.replace(/^\/+/, '') + (query ? '?' + query : '');
  }
  app.emit('request', req, res);
}
