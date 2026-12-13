import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeWithRules, compareMissing } from '../src/analyzer.js';
import { SAMPLES } from '../src/samples.js';
import { GUIDE, HOLD } from '../src/guide.js';

const everyEvidenceIsReal = (analysis, fields) => {
  const all = [...analysis.missing, analysis.priority, analysis.owner, ...analysis.nextActions].flatMap((x) => x.evidence);
  assert.ok(all.length > 0);
  for (const e of all) {
    if (e.source === 'guide') assert.equal(GUIDE.find((g) => g.id === e.ref)?.text, e.quote);
    else assert.ok(fields[e.ref].includes(e.quote), `원문에 없는 인용: ${e.quote}`);
  }
};

test('정보가 빠진 첫 보고서는 우선순위 판단을 보류한다', () => {
  const a = analyzeWithRules(SAMPLES.initial.fields);
  assert.equal(a.mode, 'rule');
  assert.deepEqual(a.missing.map((m) => m.item),
    ['빌드 번호', '기기·OS', '번호를 붙인 재현 절차', '기대 결과와 실제 결과 구분', '재현 빈도', '사용자 영향']);
  assert.equal(a.priority.value, HOLD);
  assert.equal(a.priority.evidence[0].ref, 'G-4.PRIORITY');
  assert.equal(a.owner.value, '상점 클라이언트 담당');
  everyEvidenceIsReal(a, SAMPLES.initial.fields);
});

test('보완된 보고서는 원문 근거와 함께 P2와 담당을 권고한다', () => {
  const a = analyzeWithRules(SAMPLES.resubmit.fields);
  assert.equal(a.missing.length, 0);
  assert.equal(a.priority.value, 'P2');
  assert.deepEqual(a.priority.evidence.map((e) => e.source), ['report', 'guide']);
  assert.match(a.priority.evidence[0].quote, /의도하지 않은/);
  assert.equal(a.owner.value, '상점 클라이언트 담당');
  assert.ok(a.nextActions.some((x) => /5회 재확인/.test(x.text)));
  everyEvidenceIsReal(a, SAMPLES.resubmit.fields);
});

test('부정된 문장은 P1 근거로 쓰지 않는다', () => {
  const fields = { ...SAMPLES.resubmit.fields, impact: '모든 사용자 대상이다. 구매 확인 창이 뜨기 때문에 바로 결제되지는 않는다.' };
  assert.equal(analyzeWithRules(fields).priority.value, HOLD);
});

test('확인 절차 없는 차감은 P1로 권고한다', () => {
  const fields = { ...SAMPLES.resubmit.fields, impact: '모든 사용자 대상이다. 버튼을 누르면 확인 창 없이 코인이 차감된다.' };
  const a = analyzeWithRules(fields);
  assert.equal(a.priority.value, 'P1');
  assert.equal(a.priority.evidence[1].ref, 'G-2.P1');
});

test('담당 근거가 없으면 담당 판단을 보류한다', () => {
  const a = analyzeWithRules({ environment: 'QA 서버', steps: '', observed: '화면이 이상함.', impact: '' });
  assert.equal(a.owner.value, HOLD);
  assert.ok(a.nextActions.some((x) => /운영 총괄/.test(x.text)));
});

test('재제출 비교는 보완된 항목과 남은 항목을 나눈다', () => {
  const prev = analyzeWithRules(SAMPLES.initial.fields);
  const partial = analyzeWithRules({ ...SAMPLES.resubmit.fields, impact: '' });
  assert.deepEqual(compareMissing(prev, partial).remaining, ['사용자 영향']);
  assert.equal(compareMissing(prev, partial).resolved.length, 5);
  assert.equal(compareMissing(null, prev), null);
});

test('기대 결과 문장은 담당 근거로 쓰지 않는다', () => {
  const a = analyzeWithRules(SAMPLES.resubmit.fields);
  assert.match(a.owner.evidence[0].quote, /^실제 결과/);
});
