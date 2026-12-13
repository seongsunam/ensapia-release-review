import { once } from 'node:events';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../server.js';
import { analyzeWithRules } from '../src/analyzer.js';
import { practiceSamples } from '../src/journey/practice.mjs';
import { missions, hallSessions, places } from '../src/journey/content.mjs';

async function withApp(run) {
  const server = createApp({ analyzeFn: (_, fields) => analyzeWithRules(fields) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, status = 200) => {
    const response = await fetch(base + path, body === undefined ? undefined : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const result = await response.json();
    assert.equal(response.status, status, result.error);
    return result;
  };
  const action = (role, name, data = {}, status = 200) => call(`/journey/api/${role}`, { action: name, data }, status);
  try {
    await run({ action, call, get: (role) => call(`/journey/api/${role}`) });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function join(action) {
  await action('admin', 'import');
  const invited = await action('admin', 'invite');
  await action('candidate', 'accept', { inviteVersion: invited.inviteVersion, confirmed: true });
  await action('admin', 'clock', { step: 'join' });
  return action('admin', 'checkin', { note: '가상 준비 예외를 기록합니다.' });
}

const correct = (id) => missions[id].steps.map((step) => step.choices.findIndex((choice) => choice.correct));
const activity = (view, id) => view.course.stages.flatMap((stage) => stage.activities).find((item) => item.id === id);

test('온보딩 여정은 출근 확인 뒤에 열리고 공간 방문과 미션이 같은 진행률에 쌓인다', async () => {
  await withApp(async ({ action, get }) => {
    await action('admin', 'import');
    const invited = await action('admin', 'invite');
    const before = await action('candidate', 'accept', { inviteVersion: invited.inviteVersion, confirmed: true });
    assert.equal(before.course, undefined);
    await action('candidate', 'spaceVisit', { id: 'gallery' }, 409);
    await action('admin', 'clock', { step: 'join' });
    await action('admin', 'checkin', { note: '가상 준비 예외를 기록합니다.' });

    const opened = await get('candidate');
    assert.deepEqual(opened.course.progress, [0, 5]);
    assert.equal(opened.course.next.id, 'act-welcome');
    assert.deepEqual(opened.course.discovered, ['lobby']);

    const wrong = correct('act-mind').map((index) => (index + 1) % 3);
    await action('candidate', 'missionComplete', { id: 'act-mind', answers: wrong }, 409);
    const solved = await action('candidate', 'missionComplete', { id: 'act-mind', answers: correct('act-mind'), attempts: 5 });
    assert.equal(activity(solved, 'act-mind').status, 'done');
    assert.equal(activity(solved, 'act-mind').attempts, 5);
    assert.deepEqual(solved.course.progress, [1, 5]);

    let toured;
    for (const { id } of places) toured = await action('candidate', 'spaceVisit', { id });
    assert.equal(activity(toured, 'act-campus').status, 'done');
    assert.equal(activity(toured, 'act-lounge').status, 'done');
    assert.deepEqual(toured.course.progress, [2, 5], '선택 활동은 필수 진행률에 들어가지 않는다');
  });
});

test('웰컴 세션은 착석, 필수 세션 확인, 확인 문제를 모두 마쳐야 수료된다', async () => {
  await withApp(async ({ action }) => {
    await join(action);
    await action('candidate', 'hallView', { index: 0 }, 409);
    await action('candidate', 'hallSeat');
    await action('candidate', 'hallComplete', {}, 409);
    const required = hallSessions.map((session, index) => index).filter((index) => !hallSessions[index].summary);
    for (const index of required) await action('candidate', 'hallView', { index });
    await action('candidate', 'hallComplete', {}, 409);
    const practice = hallSessions.find((session) => session.practice).practice;
    await action('candidate', 'hallPractice', { answer: practice.choices.findIndex((choice) => !choice.correct) }, 409);
    await action('candidate', 'hallPractice', { answer: practice.choices.findIndex((choice) => choice.correct) });
    const done = await action('candidate', 'hallComplete');
    assert.equal(activity(done, 'act-welcome').status, 'done');
    assert.equal(done.course.next.id, 'act-campus');
  });
});

test('실습 활동은 여정에 연결된 보고서가 승인될 때만 완료되고 참석 활동은 운영자만 기록한다', async () => {
  await withApp(async ({ action, call, get }) => {
    await join(action);
    assert.equal(activity(await get('candidate'), 'act-ojt').status, 'waiting');
    await action('admin', 'ojtAssign');
    const other = await call('/api/reports', { title: '다른 보고서', fields: practiceSamples.revision });
    await call(`/api/reports/${other.reports[0].id}/approve`, { priority: 'P2', owner: '상점 클라이언트 담당' });
    assert.equal(activity(await get('candidate'), 'act-ojt').status, 'todo', '다른 보고서의 승인은 실습을 완료하지 않는다');

    const submitted = await action('candidate', 'submitPractice', { fields: practiceSamples.revision });
    assert.equal(activity(submitted, 'act-ojt').status, 'waiting');
    await call(`/api/reports/${submitted.ojt.reportId}/approve`, { priority: 'P2', owner: '상점 클라이언트 담당' });
    assert.equal(activity(await get('candidate'), 'act-ojt').status, 'done');

    await action('candidate', 'attend', { id: 'act-month1' }, 409);
    await action('admin', 'attend', { id: 'act-mind' }, 409);
    const attended = await action('admin', 'attend', { id: 'act-month1', value: true });
    assert.equal(activity(attended, 'act-month1').status, 'done');
  });
});

test('숨긴 공간은 입사자 지도에서 빠지고 방문과 미션을 받지 않는다', async () => {
  await withApp(async ({ action, get }) => {
    await join(action);
    await action('admin', 'placeToggle', { id: 'lobby' }, 409);
    const hidden = await action('admin', 'placeToggle', { id: 'gallery' });
    assert.deepEqual(hidden.course.hidden, ['gallery']);
    const view = await get('candidate');
    assert.ok(!view.course.places.some(({ id }) => id === 'gallery'));
    assert.equal(view.course.hidden, undefined);
    await action('candidate', 'spaceVisit', { id: 'gallery' }, 409);
    await action('candidate', 'missionComplete', { id: 'act-mind', answers: correct('act-mind') }, 409);
  });
});
