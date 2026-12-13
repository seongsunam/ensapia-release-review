import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { serveOnboarding } from './src/onboarding-static.mjs';
import { FIELDS, GUIDE, GUIDE_TITLE, OWNERS, PRIORITIES } from './src/guide.js';
import { SAMPLES } from './src/samples.js';
import { normalizeFields } from './src/analyzer.js';
import { analyze, currentMode } from './src/llm.js';
import { HttpError, createStore } from './src/store.js';
import { createJourneyHandler } from './src/journey/handler.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const STATIC = {
  '/': ['public/index.html', 'text/html; charset=utf-8'],
  '/app.js': ['public/app.js', 'text/javascript; charset=utf-8'],
  '/styles.css': ['public/styles.css', 'text/css; charset=utf-8'],
};
const MAX_BODY = 64 * 1024;
const MAX_TEXT = 4000;

const clip = (v) => String(v ?? '').trim().slice(0, MAX_TEXT);

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, '요청이 너무 큽니다.');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'JSON 형식이 올바르지 않습니다.'); }
}

export function createApp({ analyzeFn = analyze } = {}) {
  const store = createStore({ analyze: analyzeFn });
  const handleJourney = createJourneyHandler({ store });
  const state = () => ({
    mode: currentMode(), reports: store.list(),
    guide: { title: GUIDE_TITLE, items: GUIDE }, fields: FIELDS, priorities: PRIORITIES, owners: OWNERS, samples: SAMPLES,
  });
  const fieldsOf = (body) => {
    const f = normalizeFields(body.fields);
    for (const k of Object.keys(f)) f[k] = clip(f[k]);
    return f;
  };

  async function route(req, url, res) {
    const m = url.pathname.match(/^\/api\/reports\/(RPT-\d+)\/(request-info|resubmit|approve)$/);
    if (req.method === 'GET' && url.pathname === '/api/state') return state();
    if (req.method !== 'POST') throw new HttpError(404, '없는 경로입니다.');
    const body = await readJson(req);
    if (url.pathname === '/api/reset') store.reset();
    else if (url.pathname === '/api/reports') {
      const report = await store.submit({ title: clip(body.title).slice(0, 120), fields: fieldsOf(body) });
      res.setHeader('X-Report-Id', report.id);
    }
    else if (m?.[2] === 'request-info') store.requestInfo(m[1], { note: clip(body.note) });
    else if (m?.[2] === 'resubmit') await store.resubmit(m[1], { fields: fieldsOf(body) });
    else if (m?.[2] === 'approve') store.approve(m[1], { priority: body.priority, owner: body.owner, note: clip(body.note) });
    else throw new HttpError(404, '없는 경로입니다.');
    return state();
  }

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (await serveOnboarding(req, res, url.pathname, ROOT)) return;
      if (await handleJourney(req, res, url.pathname)) return;
      if (url.pathname.startsWith('/api/')) {
        const data = await route(req, url, res);
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(JSON.stringify(data));
      }
      const file = STATIC[url.pathname];
      if (req.method !== 'GET' || !file) throw new HttpError(404, '없는 경로입니다.');
      res.writeHead(200, { 'content-type': file[1], 'cache-control': 'no-store' });
      res.end(await readFile(path.join(ROOT, file[0])));
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error(err);
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: status === 500 ? '서버 오류가 발생했습니다.' : err.message }));
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4173;
  const host = process.env.HOST || '127.0.0.1';
  createApp().listen(port, host, () => {
    const mode = currentMode();
    console.log(`ENSAPIA 출시 점검 에이전트: http://localhost:${port}`);
    console.log(mode.kind === 'model' ? `분석 모드: 모델 (${mode.model})` : '분석 모드: 규칙 기반 데모 (모델 연결 없음)');
  });
}
