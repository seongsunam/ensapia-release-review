const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HOLD = 'HOLD';
const STATUS = { review: '검토 대기', needs_info: '보완 요청됨', approved: '승인 완료' };

let state = null;
const reportParam = new URLSearchParams(location.search).get('report');
const linkedReportId = /^RPT-\d+$/.test(reportParam ?? '') ? reportParam : null;
const practicePath = new URLSearchParams(location.search).get('from') === 'onboarding'
  ? '/onboarding/employee/ojt' : '/journey/candidate#ojt';
let selectedId = linkedReportId;
let viewVersion = null; // null이면 최신 버전
let draft = null;       // 보고자 입력값 { title, fields }
let busy = false;

async function api(path, body) {
  const res = await fetch(path, body === undefined ? {} : {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '요청에 실패했습니다.');
  return data;
}

async function run(fn) {
  if (busy) return;
  busy = true;
  $('error').hidden = true;
  document.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  try { state = await fn(); }
  catch (err) { $('error').textContent = err.message; $('error').hidden = false; }
  finally { busy = false; render(); }
}

const latest = (r) => r.versions[r.versions.length - 1];
const time = (iso) => new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const emptyDraft = () => ({ title: '', fields: Object.fromEntries(state.fields.map((f) => [f.key, ''])) });
const pending = () => state.reports.find((r) => r.status === 'needs_info');

function readDraft() {
  const form = $('report-form');
  if (!form) return;
  draft = { title: form.elements.title.value, fields: Object.fromEntries(state.fields.map((f) => [f.key, form.elements[f.key].value])) };
}

/* ---------- 보고자 ---------- */
const HINTS = {
  environment: '서버, 빌드 번호, 기기·OS',
  steps: '번호를 붙여 단계별로',
  observed: '기대 결과와 실제 결과, 재현 빈도',
  impact: '누가 어떤 불편이나 손해를 겪는지',
};

function renderReporter() {
  if (linkedReportId) {
    $('reporter').innerHTML = '<div class="notice info"><strong>온보딩 실습에서 제출한 보고서</strong><a href="' + practicePath + '">입사자 실습 화면에서 보완 내용을 확인하세요.</a></div>';
    return;
  }
  const target = pending();
  if (!draft) draft = emptyDraft();
  const approved = state.reports.find((r) => r.status === 'approved');
  const waiting = state.reports.find((r) => r.status === 'review');
  let banner = '';
  if (target) {
    banner = `<div class="notice warn"><strong>운영자 보완 요청 · ${esc(target.id)}</strong>${esc(target.request.note)}</div>`;
  } else if (waiting) {
    banner = `<div class="notice info"><strong>${esc(waiting.id)} 제출 완료</strong>에이전트 분석이 끝났고 운영자 검토를 기다리고 있습니다.</div>`;
  } else if (approved) {
    banner = `<div class="notice ok"><strong>${esc(approved.id)} 승인 완료</strong>${esc(approved.decision.priority)} · ${esc(approved.decision.owner)}에 배정됐습니다.</div>`;
  }
  $('reporter').innerHTML = `${banner}
    <form id="report-form" autocomplete="off">
      <label for="f-title">제목</label>
      <input id="f-title" name="title" type="text" maxlength="120" value="${esc(draft.title)}" ${target ? 'readonly' : ''}>
      ${state.fields.map((f) => `
        <label for="f-${f.key}">${esc(f.label)}</label>
        <textarea id="f-${f.key}" name="${f.key}" rows="${f.key === 'environment' ? 2 : 4}" placeholder="${esc(HINTS[f.key])}">${esc(draft.fields[f.key])}</textarea>`).join('')}
      <div class="row">
        <button type="button" class="ghost" id="fill">${target ? '보완 샘플 채우기' : '샘플 채우기'}</button>
        <button type="submit">${target ? '보완해서 다시 제출' : '제출'}</button>
      </div>
    </form>`;
  $('fill').onclick = () => { draft = structuredClone(target ? state.samples.resubmit : state.samples.initial); render(); };
  $('report-form').oninput = readDraft;
  $('report-form').onsubmit = (e) => {
    e.preventDefault();
    readDraft();
    const body = structuredClone(draft);
    run(async () => {
      const next = target ? await api(`/api/reports/${target.id}/resubmit`, body) : await api('/api/reports', body);
      draft = null; viewVersion = null;
      selectedId = target ? target.id : next.reports[0].id;
      return next;
    });
  };
}

/* ---------- 운영자 ---------- */
function evidenceHtml(list) {
  if (!list?.length) return '';
  return `<details class="evidence"><summary>근거 ${list.length}건</summary>${list.map((e) => `
    <blockquote><span class="src ${e.source}">${e.source === 'guide' ? `가이드 ${esc(e.ref)} · ` : '보고서 원문 · '}${esc(e.label)}</span>${esc(e.quote)}</blockquote>`).join('')}</details>`;
}

function decisionHtml(name, d) {
  const hold = d.value === HOLD;
  return `<div class="rec"><div class="line"><span class="k">${name}</span><span class="v ${hold ? 'hold' : ''}">${hold ? '판단 보류' : esc(d.value)}</span></div>
    <p>${esc(d.reason)}</p>${evidenceHtml(d.evidence)}</div>`;
}

// 원문에서 에이전트가 근거로 쓴 문장을 강조한다.
function highlight(text, quotes) {
  let html = esc(text);
  for (const q of quotes) {
    const eq = esc(q);
    if (eq && html.includes(eq)) html = html.replace(eq, `<mark>${eq}</mark>`);
  }
  return html;
}

function renderOperator() {
  const el = $('operator');
  if (!state.reports.length) {
    el.innerHTML = '<p class="empty">접수된 보고서가 없습니다. 왼쪽에서 샘플을 채워 제출해 보세요.</p>';
    return;
  }
  const r = state.reports.find((x) => x.id === selectedId) || state.reports[0];
  selectedId = r.id;
  const v = r.versions.find((x) => x.n === viewVersion) || latest(r);
  const isLatest = v.n === latest(r).n;
  const a = v.analysis;
  const quotes = (key) => [a.priority, a.owner, ...a.nextActions].flatMap((x) => x.evidence || [])
    .filter((e) => e.source === 'report' && e.ref === key).map((e) => e.quote);

  const list = state.reports.length > 1 ? `<div class="tabs">${state.reports.map((x) =>
    `<button type="button" data-report="${x.id}" aria-pressed="${x.id === r.id}">${esc(x.id)} · ${STATUS[x.status]}</button>`).join('')}</div>` : '';
  const versions = r.versions.length > 1 ? `<div class="tabs">${r.versions.map((x) =>
    `<button type="button" data-version="${x.n}" aria-pressed="${x.n === v.n}">v${x.n}${x.n === latest(r).n ? ' (최신)' : ' (이전)'}</button>`).join('')}</div>` : '';
  const diff = v.diff ? `<div class="notice ${v.diff.remaining.length ? 'warn' : 'ok'}"><strong>재제출 비교 (v${v.n - 1} → v${v.n})</strong>보완됨: ${esc(v.diff.resolved.join(', ') || '없음')}${v.diff.remaining.length ? `\n여전히 누락: ${esc(v.diff.remaining.join(', '))}` : ''}</div>` : '';
  const modeText = a.mode === 'model' ? `모델 분석 (${esc(a.model)})` : '규칙 기반 분석';

  let actions = '';
  if (r.status === 'approved') {
    actions = `<div class="notice ok"><strong>승인 완료 · ${esc(r.decision.priority)} · ${esc(r.decision.owner)}</strong>${r.decision.followedAgent ? '에이전트 권고를 그대로 채택했습니다.' : '운영자가 에이전트 권고와 다르게 결정했습니다.'}${r.decision.note ? `\n메모: ${esc(r.decision.note)}` : ''}</div>`;
  } else if (r.status === 'needs_info') {
    actions = `<div class="notice warn"><strong>보완 요청을 보냈습니다</strong>보고자의 재제출을 기다리고 있습니다.</div>`;
  } else if (isLatest) {
    const la = latest(r).analysis;
    const note = la.missing.map((m) => `- ${m.fieldLabel}: ${m.ask}`).join('\n');
    const opt = (items, rec) => `<option value="">선택</option>${items.map((x) => `<option ${x === rec ? 'selected' : ''}>${esc(x)}</option>`).join('')}`;
    actions = `<div class="actions">
      <form class="box" id="request-form">
        <h4>보완 요청</h4>
        <label for="req-note">보고자에게 보낼 내용</label>
        <textarea id="req-note" name="note" rows="6">${esc(note)}</textarea>
        <div class="row end"><button type="submit" class="ghost">보완 요청 보내기</button></div>
      </form>
      <form class="box" id="approve-form">
        <h4>승인</h4>
        <label for="ap-priority">우선순위${la.priority.value === HOLD ? ' (권고 보류: 직접 선택)' : ''}</label>
        <select id="ap-priority" name="priority">${opt(state.priorities, la.priority.value)}</select>
        <label for="ap-owner">담당${la.owner.value === HOLD ? ' (권고 보류: 직접 선택)' : ''}</label>
        <select id="ap-owner" name="owner">${opt(state.owners, la.owner.value)}</select>
        <label for="ap-note">메모 (선택)</label>
        <input id="ap-note" name="note" type="text">
        <div class="row end"><button type="submit" class="ok">승인</button></div>
      </form></div>`;
  }

  el.innerHTML = `${list}
    <div class="head"><div><div class="title">${esc(r.id)} · ${esc(r.title)}</div>
      <div class="meta">v${v.n} · ${time(v.submittedAt)} 제출 · ${modeText}</div></div>
      <span class="badge status-${r.status}">${STATUS[r.status]}</span></div>
    ${versions}${diff}
    <h3>보고서 원문${isLatest ? '' : ' (이전 버전)'}</h3>
    <dl class="original">${state.fields.map((f) => `<dt>${esc(f.label)}</dt>${v.fields[f.key]
      ? `<dd>${highlight(v.fields[f.key], quotes(f.key))}</dd>` : '<dd class="blank">(비어 있음)</dd>'}`).join('')}</dl>
    <h3>에이전트 권고</h3>
    ${a.notes.map((n) => `<div class="notice warn">${esc(n)}</div>`).join('')}
    <div class="rec"><div class="line"><span class="k">빠진 정보</span><span class="v">${a.missing.length ? `${a.missing.length}건` : '없음'}</span></div>
      ${a.missing.length ? `<ul>${a.missing.map((m) => `<li><b>${esc(m.fieldLabel)}</b> · ${esc(m.item)}</li>`).join('')}</ul>${evidenceHtml(a.missing[0].evidence.filter((e) => e.source === 'guide'))}` : '<p>가이드의 필수 기재 항목이 모두 확인됩니다.</p>'}</div>
    ${decisionHtml('권고 우선순위', a.priority)}
    ${decisionHtml('권고 담당', a.owner)}
    <div class="rec"><div class="line"><span class="k">다음 확인 조치</span><span class="v">${a.nextActions.length}건</span></div>
      <ul>${a.nextActions.map((x) => `<li>${esc(x.text)} ${x.evidence.map((e) => `<span class="meta">[${e.source === 'guide' ? esc(e.ref) : esc(e.label)}]</span>`).join(' ')}</li>`).join('')}</ul></div>
    <h3>운영자 결정</h3>${actions || '<p class="meta">이전 버전을 보고 있습니다. 결정은 최신 버전에서 할 수 있습니다.</p>'}
    <h3>검토 기록</h3>
    <ol class="timeline">${r.history.map((h) => `<li><span><span class="actor">${esc(h.actor)}</span><br><span class="meta">v${h.version} · ${time(h.at)}</span></span><span class="note">${esc(h.note)}${h.mode ? ` <span class="meta">(${h.mode === 'model' ? '모델' : '규칙 기반'})</span>` : ''}</span></li>`).join('')}</ol>`;

  el.querySelectorAll('[data-report]').forEach((b) => { b.onclick = () => { selectedId = b.dataset.report; viewVersion = null; render(); }; });
  el.querySelectorAll('[data-version]').forEach((b) => { b.onclick = () => { viewVersion = Number(b.dataset.version); render(); }; });
  const req = $('request-form');
  if (req) req.onsubmit = (e) => {
    e.preventDefault();
    const note = req.elements.note.value;
    run(async () => {
      const next = await api(`/api/reports/${r.id}/request-info`, { note });
      draft = { title: r.title, fields: structuredClone(latest(r).fields) };
      return next;
    });
  };
  const ap = $('approve-form');
  if (ap) ap.onsubmit = (e) => {
    e.preventDefault();
    const body = { priority: ap.elements.priority.value, owner: ap.elements.owner.value, note: ap.elements.note.value };
    run(() => api(`/api/reports/${r.id}/approve`, body));
  };
}

function render() {
  if (!state) return;
  const m = $('mode');
  m.textContent = state.mode.kind === 'model' ? `모델 모드 · ${state.mode.model}` : '규칙 기반 데모 모드 · 모델 연결 없음';
  m.className = `badge ${state.mode.kind}`;
  $('guide-title').textContent = `근거로 쓰는 문서: ${state.guide.title}`;
  $('guide').innerHTML = state.guide.items.map((g) => `<dt>${esc(g.id)} · ${esc(g.title)}</dt><dd>${esc(g.text)}</dd>`).join('');
  $('reset').disabled = false;
  renderReporter();
  renderOperator();
}

$('reset').onclick = () => run(async () => { draft = null; selectedId = null; viewVersion = null; return api('/api/reset', {}); });
run(() => api('/api/state'));
