// 메모리 저장소. 서버를 다시 시작하면 비워진다(시연용).
import { compareMissing } from './analyzer.js';
import { HOLD, OWNERS, PRIORITIES } from './guide.js';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function createStore({ analyze, now = () => new Date().toISOString() }) {
  let reports = [];
  let seq = 0;

  const get = (id) => {
    const r = reports.find((x) => x.id === id);
    if (!r) throw new HttpError(404, '보고서를 찾을 수 없습니다.');
    return r;
  };
  const latest = (r) => r.versions[r.versions.length - 1];
  const log = (r, actor, type, note, extra = {}) =>
    r.history.push({ at: now(), actor, type, note, version: latest(r).n, ...extra });
  const summary = (a) =>
    `누락 ${a.missing.length}건 · 우선순위 ${a.priority.value === HOLD ? '보류' : a.priority.value} · 담당 ${a.owner.value === HOLD ? '보류' : a.owner.value}`;

  async function addVersion(r, fields) {
    const prev = r.versions.length ? latest(r).analysis : null;
    const analysis = await analyze(r.title, fields);
    const version = { n: r.versions.length + 1, fields, submittedAt: now(), analysis, diff: compareMissing(prev, analysis) };
    r.versions.push(version);
    return version;
  }

  return {
    list: () => reports,
    reset: () => { reports = []; seq = 0; },

    async submit({ title, fields }) {
      if (!title) throw new HttpError(400, '제목을 적어 주세요.');
      if (!fields.observed && !fields.steps) throw new HttpError(400, '재현 절차나 관찰 결과 중 하나는 적어 주세요.');
      seq += 1;
      const r = { id: `RPT-${String(seq).padStart(3, '0')}`, title, status: 'review', versions: [], history: [], decision: null, request: null };
      const activeReports = reports;
      const v = await addVersion(r, fields);
      if (reports !== activeReports) throw new HttpError(409, '시연 데이터가 초기화되었습니다. 다시 제출해 주세요.');
      reports.unshift(r);
      log(r, '보고자', 'submitted', '보고서를 제출했습니다.');
      log(r, '에이전트', 'analyzed', summary(v.analysis), { mode: v.analysis.mode });
      return r;
    },

    requestInfo(id, { note }) {
      const r = get(id);
      if (r.status !== 'review') throw new HttpError(409, '검토 대기 상태의 보고서만 보완을 요청할 수 있습니다.');
      if (!note) throw new HttpError(400, '보완 요청 내용을 적어 주세요.');
      r.status = 'needs_info';
      r.request = { note, at: now(), version: latest(r).n };
      log(r, '운영자', 'info_requested', note);
      return r;
    },

    async resubmit(id, { fields }) {
      const r = get(id);
      if (r.status !== 'needs_info') throw new HttpError(409, '보완 요청을 받은 보고서만 다시 제출할 수 있습니다.');
      r.status = 'review';
      const v = await addVersion(r, fields);
      log(r, '보고자', 'resubmitted', `보완해 다시 제출했습니다 (v${v.n}).`);
      const diffNote = v.diff ? ` · 이전 누락 ${v.diff.resolved.length + v.diff.remaining.length}건 중 ${v.diff.resolved.length}건 보완` : '';
      log(r, '에이전트', 'analyzed', summary(v.analysis) + diffNote, { mode: v.analysis.mode });
      return r;
    },

    approve(id, { priority, owner, note }) {
      const r = get(id);
      if (r.status !== 'review') throw new HttpError(409, '검토 대기 상태의 보고서만 승인할 수 있습니다.');
      if (!PRIORITIES.includes(priority)) throw new HttpError(400, '우선순위를 선택해 주세요.');
      if (!OWNERS.includes(owner)) throw new HttpError(400, '담당을 선택해 주세요.');
      const a = latest(r).analysis;
      r.status = 'approved';
      r.decision = { priority, owner, note: note || '', at: now(), version: latest(r).n,
        followedAgent: a.priority.value === priority && a.owner.value === owner };
      log(r, '운영자', 'approved', `승인: ${priority} · ${owner}${note ? ` · ${note}` : ''}`);
      return r;
    },
  };
}
