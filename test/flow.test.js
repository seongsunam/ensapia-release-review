import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { SAMPLES } from '../src/samples.js';

// 실제 HTTP 서버를 임시 포트에 띄워 제출 → 분석 → 보완 요청 → 재제출 → 승인 흐름을 확인한다.
async function start() {
  const server = createApp();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body) => {
    const res = await fetch(base + path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, data: await res.json() };
  };
  return { call, close: () => new Promise((r) => server.close(r)) };
}

test('제출부터 승인까지 전체 흐름', async () => {
  const { call, close } = await start();
  try {
    let { data } = await call('/api/state');
    assert.equal(data.mode.kind, 'rule');
    assert.equal(data.reports.length, 0);

    ({ data } = await call('/api/reports', SAMPLES.initial));
    let r = data.reports[0];
    assert.equal(r.id, 'RPT-001');
    assert.equal(r.status, 'review');
    assert.equal(r.versions[0].analysis.priority.value, 'HOLD');
    assert.equal(r.versions[0].analysis.missing.length, 6);

    // 보류 상태에서 값을 고르지 않으면 승인할 수 없다.
    assert.equal((await call('/api/reports/RPT-001/approve', { priority: '', owner: '' })).status, 400);
    // 보완 요청 전에는 재제출할 수 없다.
    assert.equal((await call('/api/reports/RPT-001/resubmit', SAMPLES.resubmit)).status, 409);

    ({ data } = await call('/api/reports/RPT-001/request-info', { note: '빌드 번호와 사용자 영향을 적어 주세요.' }));
    assert.equal(data.reports[0].status, 'needs_info');
    assert.equal((await call('/api/reports/RPT-001/approve', { priority: 'P2', owner: '상점 클라이언트 담당' })).status, 409);

    ({ data } = await call('/api/reports/RPT-001/resubmit', SAMPLES.resubmit));
    r = data.reports[0];
    assert.equal(r.status, 'review');
    assert.equal(r.versions.length, 2);
    assert.equal(r.versions[0].fields.impact, '', '이전 버전 원문이 남아 있어야 한다');
    assert.equal(r.versions[1].analysis.priority.value, 'P2');
    assert.equal(r.versions[1].diff.resolved.length, 6);

    ({ data } = await call('/api/reports/RPT-001/approve', { priority: 'P2', owner: '상점 클라이언트 담당', note: '' }));
    r = data.reports[0];
    assert.equal(r.status, 'approved');
    assert.equal(r.decision.followedAgent, true);
    assert.deepEqual(r.history.map((h) => h.type),
      ['submitted', 'analyzed', 'info_requested', 'resubmitted', 'analyzed', 'approved']);

    ({ data } = await call('/api/reset', {}));
    assert.equal(data.reports.length, 0);
  } finally { await close(); }
});

test('잘못된 요청은 거절한다', async () => {
  const { call, close } = await start();
  try {
    assert.equal((await call('/api/reports', { title: '', fields: {} })).status, 400);
    assert.equal((await call('/api/reports/RPT-999/approve', { priority: 'P1', owner: '결제 플랫폼 담당' })).status, 404);
    assert.equal((await call('/api/nope')).status, 404);
  } finally { await close(); }
});
