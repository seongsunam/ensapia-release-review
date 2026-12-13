import { once } from 'node:events';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../server.js';
import { analyzeWithRules } from '../src/analyzer.js';
import { practiceSamples, practiceTitle } from '../src/journey/practice.mjs';

async function withApp(run) {
  const server = createApp({ analyzeFn: (_, fields) => analyzeWithRules(fields) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (path) => {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    return response.json();
  };
  const post = async (path, body, status = 200) => {
    const response = await fetch(base + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const result = await response.json();
    assert.equal(response.status, status, result.error);
    return result;
  };
  const action = (role, name, data = {}, status = 200) => post(`/journey/api/${role}`, { action: name, data }, status);
  try {
    await run({ get, post, action, base });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function accept(action) {
  await action('admin', 'import');
  const invited = await action('admin', 'invite');
  return action('candidate', 'accept', { inviteVersion: invited.inviteVersion, confirmed: true });
}

test('입사 안내, 콘텐츠 게시, 서류 재제출, 첫날 확인과 환영 선택을 두 포털에서 공유한다', async () => {
  await withApp(async ({ get, action, base }) => {
    const page = await fetch(`${base}/journey/candidate`);
    assert.match(await page.text(), /ENSAPIA · 입사자 여정/);
    const candidate = await accept(action);
    assert.equal(candidate.journey.name, '정하람');
    const title = '가상 출시 점검 기준 안내';
    const saved = await action('admin', 'contentSave', { id: 'principles', base: 1, title, body: '테스트 환경을 기록합니다.' });
    const visible = await get('/journey/api/candidate');
    assert.notEqual(visible.content.find(({ id }) => id === 'principles').title, title);
    await action('admin', 'contentPublish', { id: 'principles', base: saved.content.find(({ id }) => id === 'principles').draft.revision });
    const published = await get('/journey/api/candidate');
    assert.equal(published.content.find(({ id }) => id === 'principles').title, title);
    const getDoc = (view) => view.documents.find(({ id }) => id === 'BANK_PROOF');
    const id = 'BANK_PROOF';
    const submitted = await action('candidate', 'submitDoc', { id, sampleIndex: 0, sequence: 0 });
    assert.equal(getDoc(submitted).version, 1);
    const reason = '시연용 항목을 보완해 주세요.';
    await action('admin', 'reviewDoc', { id, sequence: getDoc(submitted).sequence, payroll: true, decision: 'revise', reason });
    const revision = await get('/journey/api/candidate');
    assert.equal(getDoc(revision).reason, reason);
    const updated = await action('candidate', 'submitDoc', { id, sampleIndex: 1, sequence: getDoc(revision).sequence });
    const approved = await action('admin', 'reviewDoc', { id, sequence: getDoc(updated).sequence, payroll: true, decision: 'approve' });
    assert.equal(getDoc(approved).version, 2);
    assert.equal(getDoc(approved).state, 'approved');
    await action('candidate', 'welcomeKit', { choice: 'digital' });
    await action('admin', 'clock', { step: 'join' });
    await action('admin', 'checkin', { note: '가상 준비 예외를 기록합니다.' });
    const firstDay = await get('/journey/api/candidate');
    assert.equal(firstDay.welcomeKit, 'digital');
    assert.ok(firstDay.firstDay.checkinAt);
    assert.equal(firstDay.firstDay.exceptionNote, undefined);
  });
});

test('여정에 등록된 보고서만 에이전트 승인과 함께 실습을 완료한다', async () => {
  await withApp(async ({ action, get, post }) => {
    await accept(action);
    await action('candidate', 'submitPractice', { fields: practiceSamples.initial }, 409);
    await action('admin', 'clock', { step: 'join' });
    await action('admin', 'checkin', { note: '가상 준비 예외를 기록합니다.' });
    await action('admin', 'ojtAssign');
    const submitted = await action('candidate', 'submitPractice', { fields: practiceSamples.initial });
    const id = submitted.ojt.reportId;
    assert.equal(submitted.ojt.state, 'submitted');
    assert.equal((await get('/api/state')).reports[0].versions[0].analysis.priority.value, 'HOLD');
    const another = await post('/api/reports', { title: practiceTitle + ' · 별도 보고서', fields: practiceSamples.revision });
    const unrelatedId = another.reports.find((report) => report.id !== id).id;
    const decision = { priority: 'P2', owner: '상점 클라이언트 담당' };
    await post(`/api/reports/${unrelatedId}/approve`, decision);
    assert.equal((await get('/journey/api/candidate')).ojt.state, 'submitted');
    await post(`/api/reports/${id}/request-info`, { note: '테스트 빌드와 사용자 영향을 적어 주세요.' });
    const revision = await get('/journey/api/candidate');
    assert.equal(revision.ojt.state, 'revision');
    assert.match(revision.ojt.feedback, /테스트 빌드/);
    const resubmitted = await action('candidate', 'submitPractice', { fields: practiceSamples.revision });
    assert.equal(resubmitted.ojt.version, 2);
    assert.equal(resubmitted.ojt.reportId, id);
    const agent = await get('/api/state');
    const latest = agent.reports.find((report) => report.id === id).versions.at(-1);
    assert.equal(latest.analysis.priority.value, 'P2');
    assert.equal(latest.analysis.missing.length, 0);
    await post(`/api/reports/${id}/approve`, decision);
    assert.equal((await get('/journey/api/candidate')).ojt.state, 'passed');

    await post('/api/reset', {});
    const reused = await post('/api/reports', { title: '에이전트에서 별도로 접수한 보고서', fields: practiceSamples.revision });
    assert.equal(reused.reports[0].id, id);
    await post(`/api/reports/${id}/approve`, decision);
    const afterReset = await get('/journey/api/candidate');
    assert.equal(afterReset.ojt.state, 'assigned');
    assert.equal(afterReset.ojt.reportId, '');
  });
});
