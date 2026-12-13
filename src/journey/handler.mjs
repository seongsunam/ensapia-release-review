import { readFile } from 'node:fs/promises';
import { command, courseView, createState, projection, requireThat } from './domain.mjs';
import { practiceSamples, practiceTitle } from './practice.mjs';

const statePaths = new Map([
  ['/journey/api/candidate', 'candidate'],
  ['/journey/api/admin', 'admin'],
]);
const staticPaths = new Map([
  ['/journey/candidate', ['candidate.html', 'text/html']],
  ['/journey/admin', ['admin.html', 'text/html']],
  ['/journey/candidate.mjs', ['candidate.mjs', 'text/javascript']],
  ['/journey/admin.mjs', ['admin.mjs', 'text/javascript']],
  ['/journey/ui.mjs', ['ui.mjs', 'text/javascript']],
  ['/journey/space.mjs', ['space.mjs', 'text/javascript']],
  ['/journey/styles.css', ['styles.css', 'text/css']],
]);
const reportStates = { review: 'submitted', needs_info: 'revision', approved: 'passed' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

async function readCommand(req) {
  requireThat(req.headers['content-type']?.split(';')[0] === 'application/json'
    && req.headers['sec-fetch-site'] !== 'cross-site', '현재 포털에서 다시 시도해 주세요.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    requireThat(size <= 24_000, '입력 내용이 너무 깁니다.');
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  requireThat(body && typeof body.action === 'string', '요청 내용을 확인해 주세요.');
  return body;
}

function cleanFields(values) {
  return Object.fromEntries(Object.keys(practiceSamples.initial).map((key) => {
    const value = values?.[key];
    return [key, typeof value === 'string' ? value.trim().slice(0, 4000) : ''];
  }));
}

export function createJourneyHandler({ store }) {
  let state = createState();
  let linkedReport = null;
  let submitting = false;

  // Use object identity so resetting the agent and reusing an ID cannot complete a different task.
  const currentReport = () => store.list().includes(linkedReport) ? linkedReport : null;

  function snapshot(portal) {
    const view = projection(state, portal);
    const report = currentReport();
    const latest = report?.versions.at(-1);
    const version = latest?.n ?? 0;
    view.releaseStamp = `${report?.id ?? ''}:${report?.status ?? ''}:${version}`;
    if (view.ojt) {
      view.ojt = {
        ...view.ojt,
        state: report ? reportStates[report.status] : state.ojt.state,
        reportId: report?.id ?? '',
        version,
        fields: latest?.fields,
        feedback: report?.status === 'needs_info' ? report.request?.note : '',
      };
      if (portal === 'candidate') view.ojt.samples = practiceSamples;
    }
    if (portal === 'admin' || (view.ojt && state.firstDay.checkinAt)) {
      view.course = courseView(state, report ? reportStates[report.status] : state.ojt.state, portal);
    }
    return view;
  }

  async function submitPractice(portal, values) {
    requireThat(portal === 'candidate' && state.offer === 'accepted' && state.firstDay.checkinAt
      && state.ojt.state === 'assigned', '출근 확인과 과제 배정 후 제출할 수 있습니다.');
    requireThat(!submitting, '현재 보고서를 제출하는 중입니다.');
    const report = currentReport();
    requireThat(!report || report.status === 'needs_info', '보완 요청을 받은 보고서만 다시 제출할 수 있습니다.');
    const fields = cleanFields(values);
    requireThat(fields.observed || fields.steps, '재현 절차나 관찰 결과 중 하나를 적어 주세요.');
    submitting = true;
    try {
      const saved = report
        ? await store.resubmit(report.id, { fields })
        : await store.submit({ title: practiceTitle, fields });
      requireThat(store.list().includes(saved), '시연 상태가 초기화되었습니다. 다시 제출해 주세요.');
      linkedReport = saved;
    } finally {
      submitting = false;
    }
  }

  return async function handleJourney(req, res, path) {
    if (!path.startsWith('/journey/') && path !== '/journey') return false;
    try {
      const portal = statePaths.get(path);
      const asset = staticPaths.get(path);
      if (portal && req.method === 'GET') {
        send(res, 200, snapshot(portal));
      } else if (portal && req.method === 'POST') {
        const { action, data } = await readCommand(req);
        if (action === 'submitPractice') {
          await submitPractice(portal, data?.fields);
        } else {
          requireThat(!['ojtSubmit', 'ojtReview'].includes(action), '출시 점검 에이전트에서 실습 보고서를 검토해 주세요.');
          if (action === 'reset') requireThat(!submitting, '보고서 처리가 끝난 뒤 초기화해 주세요.');
          state = command(structuredClone(state), portal, action, data);
          if (action === 'reset') linkedReport = null;
        }
        send(res, 200, snapshot(portal));
      } else if (req.method === 'GET' && asset) {
        const body = await readFile(new URL(`./public/${asset[0]}`, import.meta.url));
        send(res, 200, body, asset[1]);
      } else if (req.method === 'GET' && ['/journey', '/journey/'].includes(path)) {
        res.writeHead(302, { Location: '/journey/candidate' });
        res.end();
      } else {
        send(res, 404, { error: '여정 화면을 찾을 수 없습니다.' });
      }
    } catch (error) {
      if (error.code) {
        send(res, 500, { error: '여정 화면을 불러올 수 없습니다.' });
      } else {
        send(res, error.status ?? 409, { error: error instanceof SyntaxError ? '입력 형식을 확인해 주세요.' : error.message });
      }
    }
    return true;
  };
}
