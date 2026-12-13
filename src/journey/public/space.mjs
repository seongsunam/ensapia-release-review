// 디지털 캠퍼스(가상 공간)와 온보딩 홀. 지도는 SVG로 직접 그리고, 완료 기록은 서버의 여정 상태와 공유한다.
import { x, icon, badge, btn, dialog, modal, notify, initials } from './ui.mjs';

const nodes = {
  entry: [50, 93], lobby: [50, 81], w1: [33, 81], studio: [33, 56], people: [33, 37], north: [50, 37],
  gallery: [50, 29], portal: [50, 47], testworld: [67, 37], lounge: [67, 62], e1: [67, 81],
};
const edges = [['entry', 'lobby'], ['lobby', 'w1'], ['w1', 'studio'], ['studio', 'people'], ['people', 'north'], ['north', 'gallery'],
  ['north', 'portal'], ['north', 'testworld'], ['testworld', 'lounge'], ['lounge', 'e1'], ['e1', 'lobby']];
const rooms = { people: [5, 10, 24, 24], gallery: [38, 5, 24, 20], testworld: [71, 10, 24, 24], studio: [5, 43, 24, 24], lounge: [71, 49, 24, 26], lobby: [38, 60, 24, 15] };
const npcAt = { people: [29, 32], studio: [31, 65], testworld: [63, 32], lounge: [63, 67] };
const order = ['lobby', 'people', 'studio', 'gallery', 'testworld', 'lounge'];
const rowY = (row) => 42 + row * 7;
const seatXY = (seat) => {
  const row = seat.charCodeAt(0) - 65;
  const number = Number(seat.slice(2));
  return [number <= 8 ? 14 + (number - 1) * 4 : 58 + (number - 9) * 4, rowY(row)];
};

let ctx;
let at = 'lobby';
let walking = null;
let route = [];
let selected = null;
let guide = false;
let quick = false;
let mission = null;
let hallAt = 'entry';
let session = 0;
let practiceNote = null;

const state = () => ctx.getState();
const course = () => state().course;
const place = (id) => course().places.find((item) => item.id === id);
const person = (id) => state().org.profiles.find((item) => item.id === id);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const act = (name, label, variant = 'secondary', attrs = '') => btn(label, 'data-space="' + name + '" ' + attrs, variant);
const pos = ([px, py]) => 'data-x="' + px + '" data-y="' + py + '"';

function bfs(from, to) {
  const previous = { [from]: null };
  const queue = [from];
  while (queue.length) {
    const node = queue.shift();
    if (node === to) break;
    for (const [a, b] of edges) {
      const next = a === node ? b : b === node ? a : null;
      if (next && !(next in previous)) { previous[next] = node; queue.push(next); }
    }
  }
  const path = [];
  for (let node = to; node && node !== from; node = previous[node]) path.unshift(node);
  return path;
}

// 다음 필수 활동이 있는 곳. 홀 활동이면 포털을, 탐방이면 아직 가 보지 않은 첫 공간을 가리킨다.
function recommended() {
  const next = course().next;
  if (!next) return null;
  if (next.how === 'hall') return 'portal';
  if (next.how === 'tour') return order.find((id) => place(id) && !place(id).visited) ?? null;
  return place(next.place) ? next.place : null;
}
const destinationName = (id) => id === 'portal' ? '온보딩 홀' : place(id)?.name;

function pinState(item) {
  if (item.missionDone === false) return 'todo';
  return item.visited ? 'done' : 'plain';
}

function tabs(current) {
  const hallLeft = course().stages[0].activities[0].status === 'done' ? 0 : 1;
  const campusLeft = course().progress[1] - course().progress[0] - hallLeft;
  const tab = (id, name, left) => '<a href="#' + id + '" ' + (current === id ? 'aria-current="page"' : '') + '>' + name
    + (left > 0 ? '<span class="space-count" aria-label="남은 필수 활동 ' + left + '개">' + left + '</span>' : '') + '</a>';
  return '<nav class="space-tabs" aria-label="공간 전환">' + tab('space', '캠퍼스', campusLeft) + tab('hall', '온보딩 홀', hallLeft) + '</nav>';
}

function panel() {
  const item = place(selected);
  if (!item) return '';
  const npc = item.npc && person(item.npc);
  const task = item.mission && course().missions[item.mission];
  const done = item.missionDone;
  const next = order.find((id) => place(id) && !place(id).visited);
  return '<aside class="space-panel" aria-label="' + x(item.name) + ' 안내"><div class="row spread"><div><small>' + x(item.floor) + '</small><h2>' + x(item.name) + '</h2></div>'
    + '<button type="button" class="icon-btn" data-space="close" aria-label="안내 닫기">' + icon('close') + '</button></div>'
    + '<p>' + x(item.desc) + '</p><p class="space-note">' + icon('info', 16) + x(item.note) + '</p>'
    + (npc ? '<div class="space-npc-card"><span class="avatar avatar-2" aria-hidden="true">' + initials(npc.name) + '</span><div><strong>' + x(npc.name) + '</strong><small>' + x(npc.title) + ' · ' + x(npc.relation) + '</small><small>' + x(npc.firstMeeting) + '</small></div></div>' : '')
    + (task ? '<div class="space-task"><div class="row spread"><strong>' + x(task.title) + '</strong>' + badge(done ? '완료' : task.kind, done ? 'green' : 'amber') + '</div><p>' + x(task.intro) + '</p>'
      + act('mission', done ? '미션 복습하기' : '이 공간에서 미션 시작', done ? 'secondary' : 'primary', 'data-id="' + item.mission + '"') + '</div>' : '')
    + (item.ojt ? '<div class="space-task"><div class="row spread"><strong>출시 점검 실습</strong>' + badge(done ? '완료' : '실습', done ? 'green' : 'amber') + '</div><a class="btn primary" href="#ojt">실습 보고서 열기</a></div>' : '')
    + (item.link && !item.ojt ? '<a class="btn secondary" href="#' + item.link[0] + '">' + x(item.link[1]) + '</a>' : '')
    + '<p class="small muted">캠퍼스 탐방 ' + course().discovered.length + '/' + course().places.length + (next ? ' · 다음: ' + x(place(next).name) : ' · 모두 둘러봤어요') + '</p></aside>';
}

function nextBar() {
  const target = recommended();
  if (course().complete) return '<div class="space-next done">' + icon('check', 18) + '<div><strong>첫 주 온보딩을 완주했어요</strong><span>남은 일정은 여정 지도에서 확인해요.</span></div><a class="btn secondary" href="#onboarding">여정 지도</a></div>';
  if (!target) return '';
  const next = course().next;
  return '<div class="space-next"><div><small>다음 이동 위치</small><strong>' + x(destinationName(target)) + '</strong><span>' + x(next.title) + '</span></div>'
    + act('go', x(destinationName(target)) + ' 가기', 'primary', 'data-id="' + target + '"') + '</div>';
}

function guideBubble() {
  const target = recommended();
  const here = place(at)?.name ?? '산책로';
  const text = guide ? '함께 이동하고 있어요.' : !target ? '필수 활동을 모두 마쳤어요. 편하게 둘러보세요.'
    : course().discovered.length <= 1 ? '디지털 캠퍼스에 오신 걸 환영해요. ‘' + destinationName(target) + '’까지 안내해 드릴까요?'
      : '지금 ‘' + here + '’에 계세요. 다음은 ‘' + destinationName(target) + '’예요.';
  return '<div class="space-guide"><span class="guide-face" aria-hidden="true">E</span><div><p>' + x(text) + '</p>'
    + (guide ? act('guideStop', '동행 중단하기', 'ghost') : target ? act('guideAsk', '가이드 동행 요청', 'ghost') : '') + '</div></div>';
}

export function spacePage() {
  const list = course().places;
  const target = recommended();
  const svg = '<svg class="map-art" viewBox="0 0 100 100" aria-hidden="true"><rect class="map-ground" x="1" y="1" width="98" height="98" rx="5"/>'
    + edges.map(([a, b]) => '<line class="map-walk" x1="' + nodes[a][0] + '" y1="' + nodes[a][1] + '" x2="' + nodes[b][0] + '" y2="' + nodes[b][1] + '"/>').join('')
    + '<circle class="map-plaza" cx="50" cy="47" r="6"/>'
    + list.map(({ id }) => { const [rx, ry, w, h] = rooms[id]; return '<rect class="map-room room-' + id + '" x="' + rx + '" y="' + ry + '" width="' + w + '" height="' + h + '" rx="3"/>'; }).join('')
    + '<polyline class="map-route" id="map-route" points=""/>'
    + (target && nodes[target] ? '<line class="map-hint" id="map-hint" x1="' + nodes[at][0] + '" y1="' + nodes[at][1] + '" x2="' + nodes[target][0] + '" y2="' + nodes[target][1] + '"/>' : '')
    + '<text class="map-entry" x="50" y="98.4" text-anchor="middle">입구</text></svg>';
  const pins = list.map((item) => {
    const [rx, ry, w, h] = rooms[item.id];
    const left = item.mission && item.missionDone === false ? 1 : item.ojt && item.missionDone === false ? 1 : 0;
    const classes = ['space-pin', pinState(item), at === item.id ? 'here' : '', selected === item.id ? 'selected' : '', target === item.id ? 'target' : ''].join(' ');
    return '<button type="button" class="' + classes + '" ' + pos([rx + w / 2, ry + h / 2]) + ' data-space="place" data-id="' + item.id + '" aria-label="' + x(item.name) + (left ? ', 남은 활동 1개' : item.visited ? ', 방문함' : '') + '">'
      + '<span class="pin-dot">' + (left ? left : item.visited ? icon('check', 12) : '') + '</span><span class="pin-name">' + x(item.name) + '</span>'
      + (target === item.id ? '<span class="pin-call">여기로 이동 · 다음 활동</span>' : '') + '</button>';
  }).join('');
  const npcs = list.filter((item) => item.npc && person(item.npc)).map((item) => '<button type="button" class="space-npc" ' + pos(npcAt[item.id]) + ' data-space="place" data-id="' + item.id + '" aria-label="' + x(person(item.npc).name) + ' ' + x(person(item.npc).relation) + '">' + initials(person(item.npc).name) + '</button>').join('');
  const portal = '<button type="button" class="space-portal' + (target === 'portal' ? ' target' : '') + '" ' + pos([50, 47]) + ' data-space="go" data-id="portal" aria-label="온보딩 홀로 이동">' + icon('building', 18) + '<span>온보딩 홀</span>'
    + (target === 'portal' ? '<span class="pin-call">웰컴 세션</span>' : '') + '</button>';
  const quickList = '<div class="space-quick" role="menu">' + order.filter(place).map((id, index) => { const item = place(id); return '<button type="button" role="menuitem" data-space="go" data-id="' + id + '"><span class="quick-no">' + (item.visited ? '✓' : index + 1) + '</span><span>' + x(item.name) + '<small>' + x(item.floor) + '</small></span>'
      + (target === id ? badge('다음', 'amber') : at === id ? badge('현재', 'blue') : '') + '</button>'; }).join('')
    + '<a role="menuitem" href="#hall"><span class="quick-no">' + icon('building', 14) + '</span><span>온보딩 홀<small>웰컴 세션</small></span></a></div>';
  return '<section class="space" aria-label="디지털 캠퍼스"><header class="space-hud"><a class="btn ghost" href="#onboarding">' + '← 여정 지도</a>'
    + '<div class="space-where"><strong>ENSAPIA 디지털 캠퍼스</strong><span>' + x(place(at)?.name ?? '산책로') + ' · 탐방 ' + course().discovered.length + '/' + list.length + '</span></div>'
    + act('quick', '빠른 이동', 'secondary', 'aria-expanded="' + quick + '"') + '</header>' + tabs('space') + (quick ? quickList : '')
    + '<div class="space-stage"><div class="space-map" data-map tabindex="0" aria-label="캠퍼스 지도. 방향키로 이동할 수 있어요.">' + svg + pins + npcs + portal
    + '<span class="space-me" id="space-me" ' + pos(nodes[at]) + ' aria-hidden="true">나</span>' + (guide ? '<span class="space-buddy" id="space-buddy" ' + pos([nodes[at][0] + 5, nodes[at][1] + 2]) + ' aria-hidden="true">E</span>' : '') + '</div>'
    + panel() + '</div>' + nextBar() + guideBubble()
    + '<p class="small muted space-help">바닥이나 공간 이름을 누르면 걸어가요. 가상 캠퍼스이며 실제 사옥 배치와 무관합니다.</p></section>';
}

function hallBody() {
  const { hall, sessions, seat } = course();
  const done = course().stages[0].activities[0].status === 'done';
  if (!hall.seated) {
    const seats = [];
    for (let row = 0; row < 6; row += 1) {
      for (let number = 1; number <= 16; number += 1) {
        const id = String.fromCharCode(65 + row) + '-' + String(number).padStart(2, '0');
        const [sx, sy] = seatXY(id);
        seats.push('<rect class="hall-seat' + (id === seat ? ' mine' : '') + '" x="' + (sx - 1.5) + '" y="' + (sy - 1.6) + '" width="3" height="3.2" rx=".8"/>');
      }
    }
    return '<div class="space-stage"><div class="space-map hall-map"><svg class="map-art" viewBox="0 0 100 100" aria-hidden="true"><rect class="map-ground" x="1" y="1" width="98" height="98" rx="5"/>'
      + '<rect class="hall-stage" x="18" y="8" width="64" height="20" rx="3"/><rect class="hall-screen" x="30" y="11" width="40" height="13" rx="1.5"/><text class="hall-ready" x="50" y="18.6" text-anchor="middle">WELCOME SESSION</text>'
      + '<line class="map-walk" x1="50" y1="34" x2="50" y2="93"/>' + seats.join('')
      + ['A', 'B', 'C', 'D', 'E', 'F'].map((row, index) => '<text class="hall-row" x="8" y="' + (rowY(index) + 1) + '">' + row + '</text>').join('') + '</svg>'
      + '<button type="button" class="space-pin target hall-mine" ' + pos(seatXY(seat)) + ' data-space="toSeat" aria-label="내 좌석 ' + seat + '로 이동"><span class="pin-dot"></span><span class="pin-name">내 좌석 ' + seat + '</span></button>'
      + '<span class="space-me" id="space-me" ' + pos(hallAt === 'seat' ? seatXY(seat) : [50, 93]) + ' aria-hidden="true">나</span></div></div>'
      + '<div class="space-next"><div><small>좌석 96석 중 배정 좌석</small><strong>' + seat + '</strong><span>' + (hallAt === 'seat' ? '자리에 도착했어요.' : '좌석을 누르면 자리로 걸어가요.') + '</span></div>'
      + (hallAt === 'seat' ? act('sit', '착석하기', 'primary') : act('toSeat', '내 좌석으로 이동', 'primary')) + '</div>';
  }
  const item = sessions[session];
  const required = sessions.map((entry, index) => index).filter((index) => !sessions[index].summary);
  const unseen = required.find((index) => !hall.viewed.includes(index));
  const ready = unseen === undefined && hall.practice;
  const last = session === sessions.length - 1;
  const target = recommended();
  const practice = item.practice ? '<div class="hall-practice"><strong>확인 문제</strong><p>' + x(item.practice.prompt) + '</p>'
    + (hall.practice ? badge('통과', 'green') : item.practice.choices.map((entry, index) => act('practice', x(entry.text), 'secondary', 'data-i="' + index + '"')).join(''))
    + (practiceNote ? '<p class="mission-note ' + (practiceNote.correct ? 'ok' : 'no') + '" role="status">' + x(practiceNote.feedback) + '</p>' : '') + '</div>' : '';
  const finish = done ? '<div class="hall-done">' + icon('check', 18) + '<strong>웰컴 세션을 수료했어요</strong>'
      + '<a class="btn primary" href="#space">다음 · 캠퍼스로 이동' + (target && target !== 'portal' ? ' (' + x(destinationName(target)) + ')' : '') + '</a></div>'
    : last ? (ready ? act('finish', '수료하기', 'primary') : '<p class="small muted">' + (unseen !== undefined ? '아직 보지 않은 필수 세션이 있어요.' : '세션 04의 확인 문제를 풀어 주세요.') + '</p>'
      + act('jump', unseen !== undefined ? '세션 ' + sessions[unseen].code + '로 이동' : '세션 04로 이동', 'secondary', 'data-i="' + (unseen ?? sessions.findIndex((entry) => entry.practice)) + '"')) : '';
  return '<article class="hall-screen-card" aria-live="polite"><header class="row spread"><span>ENSAPIA · 세션 ' + item.code + '</span><span>' + (session + 1) + '/' + sessions.length + ' · 좌석 ' + seat + '</span></header>'
    + '<div class="hall-slide"><small>' + (item.summary ? '요약' : item.minutes + '분') + '</small><h2>' + x(item.title) + '</h2><p class="hall-lead">' + x(item.lead) + '</p><ul>' + item.points.map((point) => '<li>' + x(point) + '</li>').join('') + '</ul>' + practice + '</div></article>'
    + '<div class="hall-player"><button type="button" class="btn secondary" data-space="session" data-i="' + (session - 1) + '"' + (session === 0 ? ' disabled' : '') + '>이전</button>'
    + '<div class="hall-segments" role="tablist" aria-label="세션">' + sessions.map((entry, index) => '<button type="button" role="tab" aria-selected="' + (index === session) + '" class="' + (hall.viewed.includes(index) ? 'seen' : '') + '" data-space="session" data-i="' + index + '" aria-label="세션 ' + entry.code + ' ' + x(entry.title) + '">' + entry.code + '</button>').join('') + '</div>'
    + '<button type="button" class="btn secondary" data-space="session" data-i="' + (session + 1) + '"' + (last ? ' disabled' : '') + '>다음</button></div>'
    + '<div class="hall-finish">' + finish + '</div>';
}

export function hallPage() {
  return '<section class="space hall" aria-label="온보딩 홀"><header class="space-hud"><a class="btn ghost" href="#space">← 캠퍼스</a>'
    + '<div class="space-where"><strong>온보딩 홀</strong><span>웰컴 세션 · ' + course().hall.viewed.length + '/' + course().sessions.filter((item) => !item.summary).length + ' 확인</span></div></header>'
    + tabs('hall') + hallBody() + '</section>';
}

// 인라인 style 속성은 CSP에 막히므로 좌표는 렌더 뒤에 CSSOM으로 넣는다.
export function placeAll() {
  for (const element of document.querySelectorAll('[data-x]')) {
    element.style.left = element.dataset.x + '%';
    element.style.top = element.dataset.y + '%';
  }
  drawRoute();
}

function drawRoute() {
  document.querySelector('#map-route')?.setAttribute('points', route.length ? [nodes[at], ...route.map((id) => nodes[id])].map((point) => point.join(',')).join(' ') : '');
}

function moveMe(point) {
  const me = document.querySelector('#space-me');
  if (me) { me.dataset.x = point[0]; me.dataset.y = point[1]; }
  const buddy = document.querySelector('#space-buddy');
  if (buddy) { buddy.dataset.x = point[0] + 5; buddy.dataset.y = point[1] + 2; }
  placeAll();
}

function stop() {
  clearInterval(walking);
  walking = null;
  route = [];
}

async function arrive(open) {
  const item = place(at);
  if (item) {
    if (open) selected = at;
    if (!item.visited) await ctx.send('spaceVisit', { id: at });
  }
  if (at === 'portal' && open) { guide = false; location.hash = 'hall'; return; }
  ctx.render();
}

function walkTo(target, open = true) {
  stop();
  if (!nodes[target]) return;
  route = bfs(at, target);
  if (!route.length || reduced()) {
    at = target;
    route = [];
    arrive(open);
    return;
  }
  document.querySelector('#map-hint')?.remove();
  drawRoute();
  walking = setInterval(() => {
    at = route.shift();
    moveMe(nodes[at]);
    if (!route.length) { stop(); arrive(open); }
  }, 180);
}

function showMission() {
  const task = course().missions[mission.id];
  const step = task.steps[mission.step];
  const note = mission.note;
  const body = mission.done
    ? '<div class="stack mission"><div class="mission-done">' + icon('check', 26) + '<strong>미션을 마쳤어요</strong><p>여정 진행률에 반영됐어요.</p></div><button type="button" class="btn primary" data-close>캠퍼스로 돌아가기</button></div>'
    : '<div class="stack mission"><div class="row spread">' + badge(task.kind, 'blue') + '<span class="small muted">' + (mission.step + 1) + '/' + task.steps.length + ' 단계 · ' + x(task.partner) + '와 함께</span></div>'
      + '<p class="mission-prompt">' + x(step.prompt) + '</p>'
      + step.choices.map((entry, index) => '<button type="button" class="mission-choice' + (note?.index === index ? (entry.correct ? ' ok' : ' no') : '') + '" data-space="choice" data-i="' + index + '"' + (note?.correct ? ' disabled' : '') + '>' + x(entry.text) + '</button>').join('')
      + (note ? '<p class="mission-note ' + (note.correct ? 'ok' : 'no') + '" role="status">' + x(step.choices[note.index].feedback) + '</p>' : '')
      + (note?.correct ? act('missionNext', mission.step === task.steps.length - 1 ? '미션 완료' : '다음 단계', 'primary') : '') + '</div>';
  dialog(task.title, body, 'bottom-sheet');
}

async function onClick(event) {
  const map = event.target.closest('[data-map]');
  const button = event.target.closest('[data-space]');
  if (!button) {
    if (map && !event.target.closest('button')) {
      const box = map.getBoundingClientRect();
      const point = [(event.clientX - box.left) / box.width * 100, (event.clientY - box.top) / box.height * 100];
      const nearest = Object.keys(nodes).sort((a, b) => Math.hypot(nodes[a][0] - point[0], nodes[a][1] - point[1]) - Math.hypot(nodes[b][0] - point[0], nodes[b][1] - point[1]))[0];
      selected = null;
      walkTo(nearest, false);
    }
    return;
  }
  const { space: name, id } = button.dataset;
  const index = Number(button.dataset.i);
  if (name === 'place' || name === 'go') {
    quick = false;
    if (location.hash !== '#space') { location.hash = 'space'; return; }
    walkTo(id);
  } else if (name === 'close') {
    selected = null;
    ctx.render();
  } else if (name === 'quick') {
    quick = !quick;
    ctx.render();
  } else if (name === 'guideAsk') {
    dialog('가이드와 함께 이동할까요?', '<div class="stack"><p>가이드가 다음 활동이 있는 ‘' + x(destinationName(recommended())) + '’까지 함께 걸어가요. 미션은 직접 시작해요.</p><div class="row wrap"><button type="button" class="btn secondary" data-close>직접 둘러볼게요</button>' + act('guideStart', '동의하고 동행 시작', 'primary') + '</div></div>');
  } else if (name === 'guideStart') {
    modal.close();
    guide = true;
    ctx.render();
    walkTo(recommended());
  } else if (name === 'guideStop') {
    guide = false;
    stop();
    ctx.render();
  } else if (name === 'mission') {
    mission = { id, step: 0, answers: [], attempts: 0, note: null, done: false };
    showMission();
  } else if (name === 'choice' && mission) {
    const entry = course().missions[mission.id].steps[mission.step].choices[index];
    mission.attempts += 1;
    mission.note = { index, correct: !!entry.correct };
    if (entry.correct) mission.answers[mission.step] = index;
    showMission();
  } else if (name === 'missionNext' && mission) {
    const task = course().missions[mission.id];
    if (mission.step < task.steps.length - 1) {
      mission.step += 1;
      mission.note = null;
    } else if (await ctx.send('missionComplete', { id: mission.id, answers: mission.answers, attempts: mission.attempts })) {
      mission.done = true;
      notify('미션을 완료했어요.');
    }
    showMission();
  } else if (name === 'toSeat') {
    const seat = seatXY(course().seat);
    const hops = [[50, seat[1]], seat];
    if (reduced()) { hallAt = 'seat'; ctx.render(); return; }
    stop();
    walking = setInterval(() => {
      moveMe(hops.shift());
      if (!hops.length) { stop(); hallAt = 'seat'; setTimeout(ctx.render, 220); }
    }, 320);
  } else if (name === 'sit') {
    session = 0;
    if (await ctx.send('hallSeat')) await ctx.send('hallView', { index: 0 });
  } else if (name === 'session' || name === 'jump') {
    if (!course().sessions[index]) return;
    session = index;
    practiceNote = null;
    if (!course().sessions[index].summary && !course().hall.viewed.includes(index)) await ctx.send('hallView', { index });
    ctx.render();
  } else if (name === 'practice') {
    const entry = course().sessions[session].practice.choices[index];
    practiceNote = entry;
    if (entry.correct) await ctx.send('hallPractice', { answer: index });
    ctx.render();
  } else if (name === 'finish') {
    if (await ctx.send('hallComplete')) notify('웰컴 세션을 수료했어요.');
  }
}

function onKey(event) {
  if (modal.open || !['#space', '#hall'].includes(location.hash)) return;
  if (location.hash === '#hall') {
    if (course()?.hall.seated && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      document.querySelector('[data-space="session"][data-i="' + (session + (event.key === 'ArrowLeft' ? -1 : 1)) + '"]:not([disabled])')?.click();
    }
    return;
  }
  if (event.key === 'Escape' && selected) { selected = null; ctx.render(); return; }
  const direction = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[event.key];
  if (!direction || walking || event.target.matches('input, textarea, select')) return;
  const neighbors = edges.flatMap(([a, b]) => a === at ? [b] : b === at ? [a] : []);
  const scored = neighbors.map((id) => {
    const dx = nodes[id][0] - nodes[at][0];
    const dy = nodes[id][1] - nodes[at][1];
    return [id, (dx * direction[0] + dy * direction[1]) / Math.hypot(dx, dy)];
  }).sort((a, b) => b[1] - a[1])[0];
  if (scored && scored[1] > 0.25) { event.preventDefault(); walkTo(scored[0], true); }
}

export function bindSpace(context) {
  ctx = context;
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', () => { stop(); quick = false; if (location.hash === '#hall') session = Math.min(session, 5); });
}

// 시연을 처음부터 다시 시작하면 화면에 남은 위치와 선택도 처음으로 돌린다.
export function resetSpace() {
  stop();
  at = 'lobby'; selected = null; guide = false; quick = false; mission = null; hallAt = 'entry'; session = 0; practiceNote = null;
}
