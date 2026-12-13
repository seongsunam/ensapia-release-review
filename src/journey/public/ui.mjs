export const app = document.querySelector('#app');
export const modal = document.querySelector('#modal');
const toast = document.querySelector('#toast');
let toastTimer;
let modalOpener;
const closeIcon = '<path d="m6 6 12 12M18 6 6 18"/>';
const paths = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  book: '<path d="M12 6a5 5 0 0 0-4-2H3v15h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V4h-5a5 5 0 0 0-4 2zm0 0v15"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
  file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zm0 0v7h7M8 13h8m-8 4h6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  log: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  close: closeIcon,
  building: '<path d="M4 21h16M6 21V3h12v18M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  alert: '<path d="m12 3 10 18H2zM12 9v5m0 3h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01"/>',
  work: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3m-13 6h18m-10 0v2h2v-2"/>',
};

export const icon = (name, size = 20) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
export const x = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const lines = (value) => x(value).replaceAll('\n', '<br>');
export const count = (pair) => pair.join('/');
const dateOptions = { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short' };
export const fmtDate = (value) => new Intl.DateTimeFormat('ko-KR', dateOptions).format(new Date(value));
export const fmtTime = (value) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
export const stamp = (value) => fmtDate(value) + ' ' + fmtTime(value);
export const initials = (name) => x(name.slice(-2));
export const disabled = (value) => value ? ' disabled' : '';
export const checked = (value) => value ? ' checked' : '';
export const selected = (value) => value ? ' selected' : '';
export const doneDoc = (doc) => ['approved', 'existing_verified', 'not_applicable'].includes(doc.state);
export const criteria = ['테스트 환경과 재현 절차 기록', '기대 결과와 관찰 결과 구분', '영향을 받는 사용자 행동 설명'];
export const offerLabels = {
  unimported: '인계 전', review: '안내 승인 대기', invited: '수락 대기', accepted: '입사 수락', declined: '입사 거절', expired: '응답 기한 경과',
};
export const docLabels = {
  requested: '미제출', not_requested: '조건부 · 미요청', submitted: '제출 완료', review_pending: '검토 대기',
  revision_requested: '보완 요청', approved: '승인', existing_verified: '기제출 확인', not_applicable: '해당 없음', exemption_pending: '해당 없음 검토',
};
export const ojtLabels = { unassigned: '배정 전', assigned: '배정 완료', submitted: '운영자 검토 대기', revision: '보완 요청', passed: '실습 완료' };
export const tone = (state) => {
  if (['accepted', 'approved', 'existing_verified', 'passed'].includes(state)) return 'green';
  if (['review', 'revision_requested', 'revision', 'expired'].includes(state)) return 'amber';
  if (['invited', 'submitted', 'review_pending', 'exemption_pending'].includes(state)) return 'blue';
  return 'neutral';
};
export const badge = (label, color = 'neutral') => '<span class="badge ' + color + '">' + x(label) + '</span>';
export const docBadge = (state) => badge(docLabels[state], tone(state));
export const offerBadge = (state) => badge(offerLabels[state], tone(state));
export const meter = (pair) => '<progress value="' + pair[0] + '" max="' + (pair[1] || 1) + '" aria-label="' + count(pair) + ' 완료"></progress>';
export const empty = (title, message, symbol = 'info') => '<div class="empty"><span class="tile">' + icon(symbol) + '</span><strong>' + x(title) + '</strong><p>' + x(message) + '</p></div>';
export const notice = (body, color = '') => '<div class="notice ' + color + '">' + icon(color === 'warn' ? 'alert' : 'info', 18) + '<div>' + body + '</div></div>';
export const btn = (label, attrs = '', variant = 'secondary') => '<button type="button" class="btn ' + variant + '" ' + attrs + '>' + label + '</button>';

export function notify(message, error = false) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = 'toast shown' + (error ? ' error' : '');
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3600);
}

export function dialog(title, body, type = '') {
  if (!modal.open) modalOpener = document.activeElement;
  modal.className = type;
  modal.innerHTML = '<header class="modal-head"><h2 id="modal-title">' + x(title) + '</h2><button type="button" class="icon-btn" aria-label="닫기" data-close autofocus>' + icon('close') + '</button></header><div class="modal-body">' + body + '</div>';
  if (!modal.open) modal.showModal();
}

modal.addEventListener('click', (event) => {
  if (event.target.closest('[data-close]') || event.target === modal) modal.close();
});
modal.addEventListener('close', () => {
  if (modalOpener?.isConnected) modalOpener.focus();
  else if (modalOpener?.dataset.focusKey) {
    document.querySelector('[data-focus-key="' + CSS.escape(modalOpener.dataset.focusKey) + '"]')?.focus();
  }
});

export function bindState(portal, onState) {
  let revision = -1;
  let releaseStamp;
  let requestSequence = 0;
  let latestApplied = 0;
  let pendingWrites = 0;
  const path = '/journey/api/' + portal;
  const apply = (snapshot, remote, sequence) => {
    if (sequence < latestApplied || snapshot.revision < revision) return snapshot;
    latestApplied = sequence;
    if (snapshot.revision === revision && snapshot.releaseStamp === releaseStamp) return snapshot;
    revision = snapshot.revision;
    releaseStamp = snapshot.releaseStamp;
    onState(snapshot, remote);
    return snapshot;
  };
  const refresh = async () => {
    if (pendingWrites) return;
    const sequence = ++requestSequence;
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error('데모 서버 연결을 확인해 주세요.');
      return apply(await response.json(), true, sequence);
    } catch {
      if (revision < 0) app.innerHTML = empty('서버에 연결할 수 없어요', '실행 터미널을 확인한 뒤 다시 열어 주세요.');
    }
  };
  const channel = new BroadcastChannel('ensapia-journey-demo');
  channel.addEventListener('message', refresh);
  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  setInterval(refresh, 2000);
  refresh();
  return async (action, data = {}) => {
    pendingWrites += 1;
    const sequence = ++requestSequence;
    try {
      const response = await fetch(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, data }),
      });
      const snapshot = await response.json();
      if (!response.ok) throw new Error(snapshot.error);
      const applied = apply(snapshot, false, sequence);
      channel.postMessage('update');
      return applied;
    } catch (error) {
      notify(error.message, true);
      return null;
    } finally {
      pendingWrites -= 1;
    }
  };
}

export function brand(withText = true) {
  return '<span class="brand-mark" aria-hidden="true">E</span>' + (withText ? '<span class="brand-text">ENSAPIA</span>' : '');
}

export function avatar(name, color = 0, extraClass = '') {
  return '<span class="avatar avatar-' + color % 5 + ' ' + extraClass + '" aria-hidden="true">' + initials(name) + '</span>';
}
