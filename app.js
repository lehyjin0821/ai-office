/* ══════════════════════════════════════════════════════════════
   AI 직원 사무실 · app.js
   - 아이소메트릭 평면도(office-diorama.png) 위에 직원 7명의
     이름 배지를 얹고, 누르면 오른쪽(모바일은 아래) 패널에 상세를 보여 줍니다.
   - firebase-config.js 에 설정값이 들어오면 Firestore(office_status)를
     실시간으로 구독해 실제 작업 상태를 표시합니다.
   ══════════════════════════════════════════════════════════════ */

import { isFirebaseConfigured, connectOfficeStatus } from './firebase-config.js';

/* ────────────────────────────────────────────────
   1. 직원 데이터
   badge.x / badge.y : 평면도 위 배지 위치 (%)
     - x 는 치와와 머리 가운데, y 는 배지 아랫변이 놓이는 지점(귀 끝 바로 위)
     - 이미지(1344×756)의 % 좌표라서 화면 폭이 달라져도 같은 자리에 놓입니다.
   short : 좁은 화면(스테이지 520px 이하)에서 쓰는 짧은 이름
   ──────────────────────────────────────────────── */
const EMPLOYEES = [
  {
    id: 'muse', name: '뮤즈(영상편집)', tag: '영상편집', color: '#B69BEF', short: '뮤즈',
    role: '영상 편집 · 컷/자막/릴스', room: '화이트보드 앞 스튜디오',
    badge: { x: 49.0, y: 35.0 },
    status: 'idle',
    task: '영상 편집 역할 배정 완료 · 시댁 릴스·편집 지시 대기',
    progress: 0, since: '대기 중',
    lines: [
      '영상 편집 맡겨 주시면 바로 움직일게요 🎬',
      '시댁 릴스 내용 알려 주시면 피클 3이랑 맞춰 볼게요!',
    ],
    recent: [
      ['오늘', '뮤즈(영상편집) 역할 확정'],
      ['대기', '시댁 릴스 자료·대화 내용 공유 대기'],
    ],
    replies: {
      ask: '아직 외부 Muse AI 직접 연동 전이라, 시댁 릴스 내용 주시면 바로 준비할게요!',
      rest: '편집 지시 오면 바로 시작할게요 😌',
    },
  },
  {
    id: 'claude', name: '클로드', tag: '기획', color: '#F5A05C', short: '클로드',
    role: '기획 · 분석 · 문서', room: '왼쪽 유리방 · 1인실',
    badge: { x: 19.5, y: 44.5 },
    status: 'working',
    task: '히로시마 3박 4일 일정표 · 연말정산 정리',
    progress: 90, since: '진행 중',
    lines: [
      '히로시마 로컬 팁까지 일정표에 다 넣었어요 📝',
      '12월 28일 연초 영업 재확인 대기 중!',
    ],
    recent: [
      ['11:54', '히로시마 일정표 로컬 팁·식당표 반영 완료'],
      ['12/16', '2026 연말정산 공제 1/15 리마인드 등록'],
      ['12/16', 'AI 직원 사무실 미니앱 제작'],
    ],
    replies: {
      ask: '히로시마 일정표는 로컬 팁까지 반영 끝났고, 12월 28일에 연초 영업만 한 번 더 확인할게요.',
      rest: '잠깐 쉬고 있을게요 ☕',
    },
  },
  {
    id: 'pickle1', name: '피클 1(여행)', tag: '여행', color: '#8FB8E0', short: '피클1',
    role: '여행 · 일정', room: '가운데 뒤 책상',
    badge: { x: 46.5, y: 50.5 },
    status: 'working',
    task: '시드니 대한항공 비즈니스 패키지 비교 완료 · 일정·숙소 결정 대기',
    progress: 100, since: '방금 완료',
    lines: [
      '시드니 KE 비즈니스 패키지 2인 1,134만~1,498만 원대 확인 완료! 🇦🇺',
      '스카이패스 26,866마일 · 매일 10:30 좌석 체크 중 ✈️',
    ],
    recent: [
      ['14:54', '부모님 시드니 KE 비즈니스 패키지 4건 비교 보고'],
      ['10:41', '런던→인천 12/4 P 소멸 확인 보고'],
      ['12/16', '제주항공 히로시마(I9ZDMI) 체크인 알림 등록'],
    ],
    replies: {
      ask: '모두투어·참좋은여행·대한항공 운임까지 다 뽑아 드렸고, 포시즌스 시드니 자유조합 견적 보실지 기다리고 있어요!',
      rest: '잠깐 눈 좀 붙이고 올게요 😴',
    },
  },
  {
    id: 'pickle2', name: '피클 2(혜택)', tag: '혜택', color: '#8FD9B6', short: '피클2',
    role: '체험단 · 쿠폰 · 앱테크 등 혜택', room: '앞 왼쪽 책상',
    badge: { x: 36.0, y: 60.5 },
    status: 'working',
    task: 'SKT 선택약정 12개월 · 미쏘 쿠폰 · 네이버쇼핑 알림',
    progress: 75, since: '진행 중',
    lines: [
      'SKT 선택약정 12개월 사전 신청 완료! 📱',
      '네이버쇼핑 홀리데이 쿠폰 17:55 알림 대기 🎟️',
    ],
    recent: [
      ['11:38', 'SKT 선택약정 25% 12개월 사전 신청 완료'],
      ['11:51', '미쏘 15% 쿠폰 발급 (앱 확인 필요)'],
      ['09:12', '아모레몰 큐리안 미스트 미당첨 확인'],
    ],
    replies: {
      ask: 'SKT 12개월 약정 사전 신청 끝냈고, 17:55 네이버쇼핑 쿠폰 알림 대기 중이에요!',
      rest: '잠깐 쉬고 올게요 🌿',
    },
  },
  {
    id: 'pickle3', name: '피클 3(콘텐츠)', tag: '콘텐츠', color: '#F3DCA8', short: '피클3',
    role: '유튜브 · 인스타 · 콘텐츠', room: '중앙 오른쪽 책상',
    badge: { x: 68.0, y: 57.5 },
    status: 'working',
    task: '인스타 호주🦘 저장글 정리 (잔여 28건) · 대마도 쇼츠',
    progress: 85, since: '2시간마다',
    lines: [
      '인스타 호주 저장글 28건 남았어요! 🧹',
      '대마도 당일치기 쇼츠 초안(57.8초) 전달 완료 🎬',
    ],
    recent: [
      ['14:09', '인스타 호주🦘 9차 정리 (52→28건, 수영 글 보존)'],
      ['10:07', '대마도 당일치기 쇼츠 초안 MP4 완성'],
      ['12/16', '흰둥흰둥혜 채널 42편 정밀 분석 완료'],
    ],
    replies: {
      ask: '호주 저장글은 28건 남았고, 대마도 쇼츠 초안은 피드백·업로드 지시 기다리는 중이에요!',
      rest: '잠깐 눈 쉬고 올게요 👀',
    },
  },
  {
    id: 'pickle4', name: '피클 4(쇼핑)', tag: '쇼핑', color: '#F7BFA8', short: '피클4',
    role: '쇼핑 · 최저가 · 배송', room: '맨 앞 아래 책상',
    badge: { x: 57.0, y: 70.0 },
    status: 'idle',
    task: '쿠팡 지엔홈 유리창시트지 리뷰 소감 대기',
    progress: 50, since: '대기 중',
    lines: [
      '지엔홈 유리창시트지 소감 주시면 리뷰 초안 써 드릴게요! 🪟',
      '오늘 퇴근 후 시트지 같이 붙이시기로 했어요.',
    ],
    recent: [
      ['12/09', '쿠팡 지엔홈 열차단 유리창시트지 배송 완료'],
      ['대기', '직접 사용 소감 한두 줄 대기 중'],
    ],
    replies: {
      ask: '쿠팡 지엔홈 유리창시트지 써 보신 소감 주시면 바로 리뷰 초안 작성할게요!',
      rest: '대기 중이에요. 시킬 일 있으면 불러 주세요 😴',
    },
  },
  {
    id: 'pickle5', name: '피클 5(가족)', tag: '가족', color: '#C3B2E6', short: '피클5',
    role: '가족 · 전화 · 기념일', room: '오른쪽 보라 소파',
    badge: { x: 83.5, y: 45.5 },
    status: 'working',
    task: '부모님 시드니 여행 일정 대기 · 20:30 아빠 안부 전화 예정',
    progress: 80, since: '오늘 20:30',
    lines: [
      '시드니 패키지 비교 완료! 부모님 일정 잡히면 바로 이어갈게요 🇦🇺',
      '아빠께는 20:30에 안부·얼큰순두부찌개 여쭐게요 📞',
    ],
    recent: [
      ['14:54', '부모님 시드니 KE 비즈니스 패키지 비교 완료'],
      ['14:09', '엄마덜 통화 완료 (수영 보류·쇼핑 OK·사랑해 전달)'],
      ['예약', '20:30 아빠덜 안부·얼큰순두부찌개 전화 예정'],
    ],
    replies: {
      ask: '시드니 패키지 1차 비교는 끝났고, 오늘 20:30에 아빠께 전화드릴 예정이에요!',
      rest: '조용히 대기 중이에요. 필요하면 불러 주세요 🌙',
    },
  },
];

const STATUS_LABEL = { working: '일하는 중', idle: '대기 중' };

/* ────────────────────────────────────────────────
   2. 상태
   ──────────────────────────────────────────────── */
const state = {
  mode: 'demo',
  filter: 'all',
  selected: 'claude',
  lastSync: Date.now(),
  people: EMPLOYEES.map((e) => ({ ...e, lines: [...e.lines], recent: e.recent.map((r) => [...r]) })),
};

const $ = (sel) => document.querySelector(sel);
const badgesEl = $('#badges');
const panelEl = $('#panel');
const chipsEl = $('#chips');
const liveChip = $('#liveChip');
const liveLabel = $('#liveLabel');
const liveSub = $('#liveSub');
const syncText = $('#syncText');
const fbModal = $('#fbModal');

/* ────────────────────────────────────────────────
   3. 배지 (평면도 위 이름표)
   ──────────────────────────────────────────────── */
function renderBadges() {
  badgesEl.innerHTML = state.people
    .map(
      (p) => `<button class="badge" type="button" data-id="${p.id}" data-status="${p.status}"
        style="--x:${p.badge.x}%;--y:${p.badge.y}%"
        aria-pressed="${p.id === state.selected}"
        aria-label="${p.name} · ${p.role} · ${STATUS_LABEL[p.status]}">
        <span class="dot" aria-hidden="true"></span><span class="b-full">${p.name}</span><span class="b-short">${p.short || p.name}</span>
      </button>`
    )
    .join('');
}

function paintBadges() {
  badgesEl.querySelectorAll('.badge').forEach((b) => {
    const p = state.people.find((x) => x.id === b.dataset.id);
    if (!p) return;
    b.dataset.status = p.status;
    b.classList.toggle('is-active', p.id === state.selected);
    b.classList.toggle('is-dim', state.filter !== 'all' && p.status !== state.filter);
    b.setAttribute('aria-pressed', String(p.id === state.selected));
    b.setAttribute('aria-label', `${p.name} · ${p.role} · ${STATUS_LABEL[p.status]}`);
  });
}

/* ────────────────────────────────────────────────
   4. 상세 패널
   ──────────────────────────────────────────────── */
function renderPanel() {
  const p = state.people.find((x) => x.id === state.selected) || state.people[0];
  const statusCls = p.status === 'working' ? 'is-working' : 'is-idle';
  const note =
    state.mode === 'live'
      ? 'Firebase 실시간 수신 중 · office_status 기준으로 표시합니다.'
      : state.mode === 'empty'
        ? 'Firebase 연결됨 · office_status 가 비어 있어 기본 상태를 표시합니다.'
        : state.mode === 'error'
          ? 'Firebase 연결 실패 · 기본 상태를 표시합니다. (연결 방법 보기)'
          : state.mode === 'connecting'
            ? 'Firebase 연결 중 · 잠시만 기다려 주세요.'
            : '데모 모드 · 아래 버튼은 화면에서만 반응합니다.';

  panelEl.innerHTML = `
    <div class="p-head">
      <div class="p-id">
        <h2>${p.name} <span class="p-badge">${p.tag}</span></h2>
        <p class="p-role">${p.role} · ${p.room}</p>
      </div>
      <span class="p-status ${statusCls}"><i></i>${STATUS_LABEL[p.status]}</span>
    </div>

    <p class="p-speech">“${p.speech || p.lines[0]}”</p>

    <div class="p-task">
      <p class="p-label">하는 일</p>
      <p class="p-taskname">${p.task}</p>
      <div class="bar"><span style="width:${Math.max(0, Math.min(100, p.progress))}%"></span></div>
      <p class="p-meta"><span>진행률 ${p.progress}%</span><span>${p.since}</span></p>
    </div>

    <div class="p-recent">
      <p class="p-label">최근 처리</p>
      <ul>${p.recent.map(([t, d]) => `<li><span class="t">${t}</span><span>${d}</span></li>`).join('')}</ul>
    </div>

    <div class="p-actions">
      <button type="button" data-act="ask">진행 상황 알려줘</button>
      <button type="button" data-act="rest">${p.status === 'working' ? '잠깐 쉬기' : '다시 일하기'}</button>
    </div>
    <p class="p-note">${note}</p>
  `;

  panelEl.querySelectorAll('[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => onAction(p.id, btn.dataset.act));
  });
  document.querySelectorAll('#panelPrompts [data-prompt-for]').forEach((a) => {
    a.hidden = a.dataset.promptFor !== p.id;
  });
}

function onAction(id, act) {
  const p = state.people.find((x) => x.id === id);
  if (!p) return;
  if (act === 'rest') {
    p.status = p.status === 'working' ? 'idle' : 'working';
    p.speech = p.replies.rest;
    p.lines.unshift(p.replies.rest);
  } else {
    p.speech = p.replies.ask;
    p.lines.unshift(p.replies.ask);
  }
  state.lastSync = Date.now();
  paint();
  const badge = badgesEl.querySelector(`.badge[data-id="${id}"]`);
  if (badge) {
    badge.animate(
      [{ transform: 'translate(-50%, -100%) scale(1)' }, { transform: 'translate(-50%, -108%) scale(1.06)' }, { transform: 'translate(-50%, -100%) scale(1)' }],
      { duration: 420, easing: 'ease-out' }
    );
  }
}

/* ────────────────────────────────────────────────
   5. 칩 · 필터 · 전체 그리기
   ──────────────────────────────────────────────── */
function renderChips() {
  chipsEl.innerHTML = state.people
    .map(
      (e) => `<button class="chip${e.id === state.selected ? ' is-active' : ''}" type="button"
        data-id="${e.id}" data-status="${e.status}" aria-pressed="${e.id === state.selected}">
        <span class="chip-dot" aria-hidden="true"></span>${e.name}
        <span class="chip-st">${STATUS_LABEL[e.status]}</span>
      </button>`
    )
    .join('');
}

function paint() {
  paintBadges();

  const working = state.people.filter((p) => p.status === 'working').length;
  $('#cntAll').textContent = state.people.length;
  $('#cntWorking').textContent = working;
  $('#cntIdle').textContent = state.people.length - working;

  renderChips();
  renderPanel();
}

function selectPerson(id, scroll = false) {
  if (!state.people.some((p) => p.id === id)) return;
  state.selected = id;
  paint();
  if (scroll && window.matchMedia('(max-width: 1140px)').matches) {
    panelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ────────────────────────────────────────────────
   6. 이벤트
   ──────────────────────────────────────────────── */
badgesEl.addEventListener('click', (ev) => {
  const b = ev.target.closest('.badge');
  if (b) selectPerson(b.dataset.id, true);
});
chipsEl.addEventListener('click', (ev) => {
  const chip = ev.target.closest('.chip');
  if (chip) selectPerson(chip.dataset.id, true);
});
$('#filters').addEventListener('click', (ev) => {
  const btn = ev.target.closest('.filter');
  if (!btn) return;
  state.filter = btn.dataset.filter;
  document.querySelectorAll('.filter').forEach((b) => {
    const on = b === btn;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  paint();
});

/* ────────────────────────────────────────────────
   7. Firebase 모달
   ──────────────────────────────────────────────── */
function openModal() {
  fbModal.hidden = false;
  document.body.style.overflow = 'hidden';
  const box = $('#fbStateBox');
  if (!box) return;
  const connected = state.mode === 'live' || state.mode === 'empty';
  box.dataset.mode = connected ? 'live' : 'demo';
  const title =
    state.mode === 'live'
      ? '현재: Firebase 실시간 수신 중 (LIVE)'
      : state.mode === 'empty'
        ? '현재: Firebase 연결됨 (대기 중 · 기본 표시)'
        : state.mode === 'error'
          ? '현재: Firebase 연결 실패 (기본 표시 중)'
          : state.mode === 'connecting'
            ? '현재: Firebase 연결 중 (기본 표시 중)'
            : '현재: 데모 모드';
  const sub =
    state.mode === 'live'
      ? 'office_status 컬렉션을 실시간으로 구독 중입니다'
      : state.mode === 'empty'
        ? 'office_status 가 비어 있어 7명 기본 상태로 표시합니다'
        : state.mode === 'error'
          ? 'Firestore 규칙·네트워크를 확인해 주세요 (지금은 기본 상태로 표시)'
          : 'firebaseConfig 값이 비어 있습니다';
  box.innerHTML = `<span class="state-dot"></span><div><b>${title}</b><small>${sub}</small></div>`;
}

function closeModal() {
  fbModal.hidden = true;
  document.body.style.overflow = '';
}

$('#fbBtn').addEventListener('click', openModal);
liveChip.addEventListener('click', openModal);
$('#fbClose').addEventListener('click', closeModal);
fbModal.addEventListener('click', (ev) => {
  if (ev.target === fbModal) closeModal();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !fbModal.hidden) closeModal();
});

/* ────────────────────────────────────────────────
   8. 라이브 모드 표시
   ──────────────────────────────────────────────── */
const MODE_TEXT = {
  demo: { label: 'DEMO', sub: '데모 모드', tone: 'demo' },
  connecting: { label: 'DEMO', sub: '연결 중…', tone: 'demo', connecting: true },
  empty: { label: 'LIVE', sub: '대기 중', tone: 'live' },
  live: { label: 'LIVE', sub: '실시간 수신 중', tone: 'live' },
  error: { label: 'OFFLINE', sub: '기본 표시 중', tone: 'error' },
};

function setMode(mode) {
  state.mode = mode;
  const t = MODE_TEXT[mode] || MODE_TEXT.demo;
  liveChip.dataset.mode = t.tone;
  if (t.connecting) liveChip.dataset.connecting = '1';
  else delete liveChip.dataset.connecting;
  liveLabel.textContent = t.label;
  if (liveSub) liveSub.textContent = t.sub;
  liveChip.title = `Firebase: ${t.label} · ${t.sub} (눌러서 연결 방법 보기)`;
  if (!fbModal.hidden) openModal();
}

/* ────────────────────────────────────────────────
   9. Firestore 실시간 반영
   ──────────────────────────────────────────────── */
const normalizeId = (id) => String(id).toLowerCase().replace(/[^a-z0-9]/g, '');

function applyRemote(docs) {
  if (!Array.isArray(docs) || !docs.length) return;
  let touched = false;
  docs.forEach((doc) => {
    const p = state.people.find((x) => x.id === normalizeId(doc.id));
    if (!p) return;
    if (doc.status === 'working' || doc.status === 'idle') p.status = doc.status;
    if (typeof doc.task === 'string' && doc.task) p.task = doc.task;
    if (typeof doc.progress === 'number' && Number.isFinite(doc.progress)) {
      p.progress = Math.max(0, Math.min(100, Math.round(doc.progress)));
    }
    const say = doc.bubble ?? doc.speech;
    if (typeof say === 'string' && say) {
      p.speech = say;
      if (p.lines[0] !== say) p.lines.unshift(say);
    }
    if (typeof doc.since === 'string' && doc.since) p.since = doc.since;
    touched = true;
  });
  if (touched) {
    state.lastSync = Date.now();
    paint();
  }
}

function tickSync() {
  const s = Math.max(0, Math.round((Date.now() - state.lastSync) / 1000));
  const live = state.mode === 'live' || state.mode === 'empty';
  if (s < 5) syncText.textContent = live ? '실시간 연결됨' : '방금 업데이트';
  else syncText.textContent = `${s}초 전 업데이트`;
}

/* ────────────────────────────────────────────────
   10. 부팅
   ──────────────────────────────────────────────── */
renderBadges();
setMode(isFirebaseConfigured() ? 'connecting' : 'demo');
paint();
tickSync();

setInterval(tickSync, 5000);

/* 데모 모드에서만 도는 살아있는 움직임 */
setInterval(() => {
  if (state.mode === 'live') return;
  const pool = state.people.filter((p) => p.id !== 'muse');
  const p = pool[Math.floor(Math.random() * pool.length)];
  if (!p) return;
  if (Math.random() < 0.45) p.status = p.status === 'working' ? 'idle' : 'working';
  if (p.status === 'working') {
    p.progress = Math.min(99, p.progress + Math.round(Math.random() * 6));
    p.since = `${Math.floor(Math.random() * 30) + 2}분째`;
  }
  state.lastSync = Date.now();
  paint();
}, 11000);

connectOfficeStatus({
  onSnapshot: (docs) => {
    if (Array.isArray(docs) && docs.length) {
      setMode('live');
      applyRemote(docs);
    } else {
      setMode('empty');
    }
  },
  onStatus: (st) => {
    if (st.mode === 'connecting') setMode('connecting');
    else if (st.mode === 'error') setMode('error');
    else if (st.mode === 'demo') setMode('demo');
    // 'live' 는 onSnapshot 핸들러에서 문서 개수와 함께 처리합니다
  },
});
