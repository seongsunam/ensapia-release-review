// 규칙 기반 분석기. 모델 연결 없이도 같은 결과 형식을 만든다.
// 모든 권고에는 보고서 원문 또는 가상 운영 가이드의 근거를 붙이고,
// 근거 문장을 찾지 못하면 값을 정하지 않고 보류(HOLD)한다.
import { FIELDS, HOLD, guideById } from './guide.js';

const label = (key) => FIELDS.find((f) => f.key === key).label;

export const guideEv = (id) => {
  const g = guideById(id);
  return { source: 'guide', ref: g.id, label: g.title, quote: g.text };
};
export const reportEv = (field, quote) => ({ source: 'report', ref: field, label: label(field), quote });

const sentences = (text) =>
  String(text || '').split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);

const NEGATION = /(않|아니|못\s*하|없(?!이))/;

// 필드들에서 패턴에 맞는 첫 문장을 찾는다. rejectNegated가 켜져 있으면
// "바로 결제되지는 않는다"처럼 부정된 문장은 근거로 쓰지 않는다.
function findSentence(fields, keys, pattern, { rejectNegated = false } = {}) {
  for (const key of keys) {
    for (const s of sentences(fields[key])) {
      const m = s.match(pattern);
      if (!m || /^기대\s*결과/.test(s)) continue; // 기대 결과는 실제 현상의 근거가 아니다
      if (rejectNegated && NEGATION.test(s.slice(m.index + m[0].length))) continue;
      return reportEv(key, s);
    }
  }
  return null;
}

const CHECKS = [
  { key: 'env.server', field: 'environment', item: '테스트 서버',
    ok: (f) => /(qa|스테이징|staging|테스트\s*서버|개발\s*서버|사전\s*검증)/i.test(f.environment),
    ask: '어느 서버(QA, 스테이징 등)에서 확인했는지 적어 주세요.' },
  { key: 'env.build', field: 'environment', item: '빌드 번호',
    ok: (f) => /\d+\.\d+(\.\d+)?|빌드\s*#?\d+/.test(f.environment),
    ask: '확인한 빌드 번호를 적어 주세요.' },
  { key: 'env.device', field: 'environment', item: '기기·OS',
    ok: (f) => /(android|ios|iphone|ipad|galaxy|갤럭시|아이폰|아이패드|pixel|픽셀|windows|macos|pc|chrome|크롬|safari|사파리)/i.test(f.environment),
    ask: '사용한 기기와 OS 버전을 적어 주세요.' },
  { key: 'steps.numbered', field: 'steps', item: '번호를 붙인 재현 절차',
    ok: (f) => String(f.steps || '').split('\n').filter((l) => /^\s*\d+\s*[.)]/.test(l)).length >= 3,
    ask: '재현 절차를 번호를 붙여 3단계 이상으로 나눠 적어 주세요.' },
  { key: 'observed.expected', field: 'observed', item: '기대 결과와 실제 결과 구분',
    ok: (f) => /(기대|예상|정상|원래)/.test(f.observed) && /(실제|하지만|그러나|대신)/.test(f.observed),
    ask: '기대한 결과와 실제 결과를 나눠 적어 주세요.' },
  { key: 'observed.frequency', field: 'observed', item: '재현 빈도',
    ok: (f) => /(\d+\s*회\s*(중|시도)|\d+\s*\/\s*\d+|항상|매번|간헐|가끔|\d+\s*%|재현율)/.test(`${f.observed}\n${f.steps}`),
    ask: '몇 회 시도해 몇 회 재현됐는지 적어 주세요.' },
  { key: 'impact.present', field: 'impact', item: '사용자 영향',
    ok: (f) => String(f.impact || '').trim().length >= 10 && !/^(모름|모르겠|확인\s*필요|미확인|없음)/.test(String(f.impact).trim()),
    ask: '어떤 사용자가 어떤 불편이나 손해를 겪는지 적어 주세요.' },
];

const PRIORITY_RULES = [
  { value: 'P1', guide: 'G-2.P1', rejectNegated: true,
    pattern: /(확인\s*(창|절차)\s*없이|즉시\s*(차감|결제)|바로\s*(차감|결제)|크래시|강제\s*종료|앱이\s*종료|진행(이|을)?\s*(불가|할 수 없)|데이터\s*손실)/,
    reason: '확인 절차 없는 재화 차감, 앱 종료, 진행 불가 중 하나에 해당하는 문장이 있습니다.' },
  { value: 'P2', guide: 'G-2.P2', rejectNegated: true,
    pattern: /(의도(하지|치)\s*않|잘못\s*누|실수로|오조작|오구매|엉뚱한)/,
    reason: '기능은 동작하지만 화면 변화로 의도하지 않은 조작이 생길 수 있다는 문장이 있습니다.' },
  { value: 'P3', guide: 'G-2.P3', rejectNegated: false,
    pattern: /(외관|보기에만|정렬만|색상만|오타|조작에는?\s*영향(이)?\s*없)/,
    reason: '조작과 결과에 영향이 없는 외관상 문제라는 문장이 있습니다.' },
];

const OWNER_RULES = [
  { value: '결제 플랫폼 담당', guide: 'G-3.PAY',
    pattern: /(차감\s*(오류|실패)|중복\s*(차감|결제)|결제\s*(실패|오류)|잘못\s*차감|환불)/ },
  { value: '상점 클라이언트 담당', guide: 'G-3.STORE',
    pattern: /(구매\s*버튼|버튼\s*(위치|배치)|상점\s*(목록|화면)|레이아웃)/ },
  { value: '아바타 콘텐츠 담당', guide: 'G-3.AVATAR',
    pattern: /((배경|아바타)(이|가)?\s*(깨|안\s*보|표시되지|로딩되지)|리소스|텍스처)/ },
];

export function normalizeFields(input = {}) {
  const out = {};
  for (const { key } of FIELDS) out[key] = String(input[key] ?? '').trim();
  return out;
}

export function findMissing(fields) {
  return CHECKS.filter((c) => !c.ok(fields)).map((c) => ({
    key: c.key, field: c.field, fieldLabel: label(c.field), item: c.item, ask: c.ask,
    evidence: [guideEv('G-1'), ...(fields[c.field] ? [reportEv(c.field, fields[c.field])] : [])],
  }));
}

function decidePriority(fields, missing) {
  const blockers = missing.filter((m) => m.key === 'impact.present' || m.key === 'observed.frequency');
  if (blockers.length) {
    return { value: HOLD,
      reason: `${blockers.map((b) => b.item).join(', ')} 정보가 없어 우선순위를 정하지 않았습니다.`,
      evidence: [guideEv('G-4.PRIORITY')] };
  }
  for (const rule of PRIORITY_RULES) {
    const ev = findSentence(fields, ['impact', 'observed'], rule.pattern, { rejectNegated: rule.rejectNegated });
    if (ev) return { value: rule.value, reason: rule.reason, evidence: [ev, guideEv(rule.guide)] };
  }
  return { value: HOLD,
    reason: '보고서에서 우선순위 기준에 해당하는 문장을 찾지 못했습니다. 운영자가 직접 판단해 주세요.',
    evidence: [guideEv('G-4.PRIORITY')] };
}

function decideOwner(fields) {
  for (const rule of OWNER_RULES) {
    const ev = findSentence(fields, ['observed', 'steps', 'impact'], rule.pattern, { rejectNegated: true });
    if (ev) return { value: rule.value, reason: `${guideById(rule.guide).title.split('· ')[1]} 영역에 해당하는 문장이 있습니다.`, evidence: [ev, guideEv(rule.guide)] };
  }
  return { value: HOLD, reason: '담당을 가를 근거 문장을 찾지 못했습니다. 운영 총괄의 분류가 필요합니다.', evidence: [guideEv('G-4.OWNER')] };
}

function decideActions(fields, missing, priority, owner) {
  const actions = missing.map((m) => ({ text: `보고자에게 확인 요청: ${m.ask}`, evidence: [guideEv('G-1')] }));
  if (owner.value === HOLD) actions.push({ text: '운영 총괄이 담당을 직접 분류합니다.', evidence: [guideEv('G-4.OWNER')] });
  if (!/(다른|일반)\s*(시즌\s*)?(배경|상품)/.test(`${fields.observed}\n${fields.steps}`)) {
    actions.push({ text: '같은 화면의 다른 상품에서도 재현되는지 확인합니다.', evidence: [guideEv('G-5.SCOPE')] });
  }
  if (priority.value === 'P1' || priority.value === 'P2') {
    actions.push({ text: `수정 빌드에서 같은 절차로 5회 재확인합니다${owner.value !== HOLD ? ` (${owner.value}에 전달)` : ''}.`, evidence: [guideEv('G-5.RECHECK')] });
  }
  return actions;
}

export function analyzeWithRules(rawFields) {
  const fields = normalizeFields(rawFields);
  const missing = findMissing(fields);
  const priority = decidePriority(fields, missing);
  const owner = decideOwner(fields);
  const nextActions = decideActions(fields, missing, priority, owner);
  return { mode: 'rule', model: null, missing, priority, owner, nextActions, notes: [] };
}

// 이전 분석과 비교해 무엇이 보완됐는지 계산한다.
export function compareMissing(prevAnalysis, nextAnalysis) {
  if (!prevAnalysis) return null;
  const nextItems = new Set(nextAnalysis.missing.map((m) => m.item));
  return {
    resolved: prevAnalysis.missing.filter((m) => !nextItems.has(m.item)).map((m) => m.item),
    remaining: prevAnalysis.missing.filter((m) => nextItems.has(m.item)).map((m) => m.item),
  };
}
