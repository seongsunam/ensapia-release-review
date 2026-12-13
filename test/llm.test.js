import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, applyGuardrails, verifyEvidence } from '../src/llm.js';
import { SAMPLES } from '../src/samples.js';
import { HOLD, guideById } from '../src/guide.js';

// 실제 모델을 호출하지 않는다. 모델 출력을 흉내 낸 값으로 서버 쪽 검증만 확인한다.
const fields = SAMPLES.resubmit.fields;
const reportQuote = '익숙한 자리를 누르면 의도하지 않은 선물하기 화면이 열릴 수 있다.';
const good = {
  missing: [],
  priority: { value: 'P2', reason: '오조작 가능', evidence: [
    { source: 'report', ref: 'impact', quote: reportQuote },
    { source: 'guide', ref: 'G-2.P2', quote: guideById('G-2.P2').text } ] },
  owner: { value: '상점 클라이언트 담당', reason: '버튼 배치', evidence: [
    { source: 'report', ref: 'observed', quote: '5회 중 5회 재현.' },
    { source: 'guide', ref: 'G-3.STORE', quote: guideById('G-3.STORE').text } ] },
  nextActions: [{ text: '수정 빌드 재확인', evidence: [{ source: 'guide', ref: 'G-5.RECHECK', quote: guideById('G-5.RECHECK').text }] }],
};

test('원문에 있는 인용만 근거로 남긴다', () => {
  const kept = verifyEvidence([
    { source: 'report', ref: 'impact', quote: reportQuote },
    { source: 'report', ref: 'impact', quote: '코인이 즉시 차감된다.' },
    { source: 'guide', ref: 'G-9', quote: '없는 조항' },
  ], fields);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].label, '사용자 영향');
});

test('근거가 검증된 권고는 그대로 통과한다', () => {
  const a = applyGuardrails(good, fields);
  assert.equal(a.priority.value, 'P2');
  assert.equal(a.owner.value, '상점 클라이언트 담당');
  assert.equal(a.nextActions.length, 1);
  assert.deepEqual(a.notes, []);
});

test('지어낸 인용에 기대는 권고는 보류로 바꾼다', () => {
  const bad = structuredClone(good);
  bad.priority = { value: 'P1', reason: '차감', evidence: [
    { source: 'report', ref: 'impact', quote: '확인 창 없이 코인이 차감된다.' },
    { source: 'guide', ref: 'G-2.P1', quote: guideById('G-2.P1').text } ] };
  bad.nextActions.push({ text: '근거 없는 조치', evidence: [] });
  const a = applyGuardrails(bad, fields);
  assert.equal(a.priority.value, HOLD);
  assert.equal(a.nextActions.length, 1);
  assert.equal(a.notes.length, 2);
});

test('모델 호출이 실패하면 규칙 기반으로 돌아가고 그 사실을 남긴다', async () => {
  process.env.ANTHROPIC_API_KEY = 'test-placeholder';
  try {
    const a = await analyze('제목', fields, { call: async () => { throw new Error('연결 실패'); } });
    assert.equal(a.mode, 'rule');
    assert.match(a.notes[0], /연결 실패/);
    const b = await analyze('제목', fields, { call: async () => ({ raw: good, servedBy: 'stub-model' }) });
    assert.equal(b.mode, 'model');
    assert.equal(b.model, 'stub-model');
  } finally { delete process.env.ANTHROPIC_API_KEY; }
});
