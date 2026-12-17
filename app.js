/* ══════════════════════════════════════════════════════════════
   AI 직원 사무실 · app.js  (🎄 크리스마스 에디션)
   - 아이소메트릭 크리스마스 오피스를 SVG로 그리고,
     치와와 직원 7명이 각자 책상에 앉아 일합니다.
   - firebase-config.js 에 설정값이 들어오면 Firestore(office_status)를
     실시간으로 구독해 실제 작업 상태를 표시합니다.
   ══════════════════════════════════════════════════════════════ */

import { isFirebaseConfigured, connectOfficeStatus } from './firebase-config.js';

/* ────────────────────────────────────────────────
   1. 직원 데이터
   ──────────────────────────────────────────────── */
const EMPLOYEES = [
  {
    id: 'muse', name: '뮤즈(영상편집)', tag: '영상편집', color: '#A78BEA',
    role: '영상 편집 · 컷/자막/릴스', room: '중앙 편집 스튜디오',
    seat: { x: 49, y: 20, s: 1.5 },
    desk: { x: 36, y: 25, w: 26, d: 15 },
    look: {
      hat: 'beanie', hatCol: '#9F86E0', pom: '#EFE6FF',
      outer: '#B69BEF', scarf: '#8A70D4', mitten: '#D8CAFA', chair: '#E9E0F7',
      accent: '#A78BEA',
    },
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
    id: 'claude', name: '클로드', tag: '기획', color: '#F5A05C',
    role: '기획 · 분석 · 문서', room: '왼쪽 유리방 · 1인실',
    seat: { x: 15.5, y: 28, s: 1.35 },
    desk: { x: 5, y: 33, w: 21, d: 13 },
    look: {
      hat: 'santa', hatCol: '#F08A4B', pom: '#FFF3E4',
      outer: '#F7BC92', scarf: '#E49454', mitten: '#FFD9BC', chair: '#F7E7D9',
      accent: '#F5A05C', glasses: true,
    },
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
    id: 'pickle1', name: '피클 1(여행)', tag: '여행', color: '#5FCFA0',
    role: '여행 · 일정', room: '여행 책상 · 창가 쪽',
    seat: { x: 35, y: 51, s: 1.35 },
    desk: { x: 24, y: 56, w: 22, d: 13 },
    look: {
      hat: 'santa', hatCol: '#E2574C', pom: '#FFF6EA',
      outer: '#8FE0BE', scarf: '#4FB68A', mitten: '#C7F2E0', chair: '#E4F3EA',
      accent: '#5FCFA0',
    },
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
    id: 'pickle2', name: '피클 2(혜택)', tag: '혜택', color: '#5FCFA0',
    role: '체험단 · 쿠폰 · 앱테크 등 혜택', room: '혜택 책상',
    seat: { x: 77, y: 29, s: 1.35 },
    desk: { x: 66, y: 34, w: 22, d: 13 },
    look: {
      hat: 'earmuffs', hatCol: '#5FCFA0', pom: '#D8F7E8',
      outer: '#7ED6B2', scarf: '#FFF3E4', mitten: '#E2574C', chair: '#E2F4EB',
      accent: '#5FCFA0',
    },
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
    id: 'pickle3', name: '피클 3(콘텐츠)', tag: '콘텐츠', color: '#5FCFA0',
    role: '유튜브 · 인스타 · 콘텐츠', room: '편집 책상',
    seat: { x: 20, y: 71, s: 1.35 },
    desk: { x: 9, y: 76, w: 22, d: 13 },
    look: {
      hat: 'knit', hatCol: '#63C79B', pom: '#FFF3E4',
      outer: '#88DDBB', scarf: '#E2574C', mitten: '#FFF3E4', chair: '#E2F4EB',
      accent: '#5FCFA0',
    },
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
    id: 'pickle4', name: '피클 4(쇼핑)', tag: '쇼핑', color: '#5FCFA0',
    role: '쇼핑 · 최저가 · 배송', room: '쇼핑 책상',
    seat: { x: 51, y: 65, s: 1.35 },
    desk: { x: 40, y: 70, w: 22, d: 13 },
    look: {
      hat: 'hood', hatCol: '#74CFAB', pom: '#FFF3E4',
      outer: '#97E4C4', scarf: '#4FB68A', mitten: '#E2574C', chair: '#E2F4EB',
      accent: '#5FCFA0', tongue: true,
    },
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
    id: 'pickle5', name: '피클 5(가족)', tag: '가족', color: '#5FCFA0',
    role: '가족 · 전화 · 기념일', room: '조용한 책상',
    seat: { x: 77, y: 57, s: 1.35 },
    desk: { x: 66, y: 62, w: 22, d: 13 },
    look: {
      hat: 'beanie', hatCol: '#5BC79A', pom: '#FFF3E4',
      outer: '#7FD3AE', scarf: '#FFF3E4', mitten: '#8FE0BE', chair: '#E2F4EB',
      accent: '#5FCFA0',
    },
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
   2. 아이소메트릭 유틸
   ──────────────────────────────────────────────── */
const VB = { w: 1280, h: 900 };
const K = 6.1;
const OX = 640;
const OY = 274;
const CX = Math.cos(Math.PI / 6) * K;   // 5.1096
const SY = Math.sin(Math.PI / 6) * K;   // 2.95
const WALL_H = 48;
const DESK_H = 9.5;

const f1 = (n) => (Math.round(n * 10) / 10).toString();

const P = (x, y, z = 0) => [OX + (x - y) * CX, OY + (x + y) * SY - z * K];

function poly(list, fill, extra = '') {
  const pts = list
    .map(([x, y, z]) => {
      const p = P(x, y, z || 0);
      return f1(p[0]) + ',' + f1(p[1]);
    })
    .join(' ');
  return `<polygon points="${pts}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
}

function line3(a, b, attr = '') {
  const p = P(a[0], a[1], a[2] || 0);
  const q = P(b[0], b[1], b[2] || 0);
  return `<path d="M ${f1(p[0])} ${f1(p[1])} L ${f1(q[0])} ${f1(q[1])}" ${attr}/>`;
}

/** 아이소메트릭 상자: 앞면 두 개 + 윗면 */
function box(x, y, w, d, h, z0, c) {
  const z = z0 || 0;
  const t = z + h;
  return (
    poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], c.l) +
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], c.r) +
    poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], c.t)
  );
}

/** 벽면 좌표계: y = const 평면 (u = x, v = 높이) */
function planeY(y0) {
  const e = OX + (0 - y0) * CX;
  const f = OY + (0 + y0) * SY;
  return `matrix(${CX.toFixed(4)},${SY.toFixed(4)},0,${(-K).toFixed(4)},${f1(e)},${f1(f)})`;
}
/** 벽면 좌표계: x = const 평면 (u = y, v = 높이) */
function planeX(x0) {
  const e = OX + (x0 - 0) * CX;
  const f = OY + (x0 + 0) * SY;
  return `matrix(${(-CX).toFixed(4)},${SY.toFixed(4)},0,${(-K).toFixed(4)},${f1(e)},${f1(f)})`;
}

/** 벽 위 임의 지점의 화면 좌표 (side: 'R' = y0 벽, 'L' = x0 벽) */
function wallPoint(side, u, v) {
  return side === 'R'
    ? [OX + CX * u, OY + SY * u - K * v]
    : [OX - CX * u, OY + SY * u - K * v];
}

function mix(hex, target, t) {
  const a = hex.replace('#', '');
  const b = target.replace('#', '');
  const pa = [0, 2, 4].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [0, 2, 4].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/* ────────────────────────────────────────────────
   3. 사무실 소품
   ──────────────────────────────────────────────── */
const WOOD = { t: '#F3D3AE', l: '#E3B98D', r: '#D3A176' };
const LEG = { t: '#DDB68C', l: '#C99C72', r: '#B98C63' };
const PINE = '#2F7A57';
const PINE_2 = '#256B49';
const GOLD = '#F2C14E';
const BERRY = '#E2574C';

function desk(x, y, w = 22, d = 13) {
  let s = '';
  const [scx, scy] = P(x + w / 2, y + d / 2, 0);
  s += `<ellipse cx="${f1(scx)}" cy="${f1(scy + 3)}" rx="${f1((w + d) * 0.44)}" ry="${f1((w + d) * 0.18)}" fill="#6B4A33" opacity=".16"/>`;
  [[x + 1.0, y + 1.0], [x + w - 2.2, y + 1.0], [x + 1.0, y + d - 2.2], [x + w - 2.2, y + d - 2.2]].forEach(([lx, ly]) => {
    s += box(lx, ly, 1.2, 1.2, DESK_H - 3.4, 0, LEG);
  });
  // 오른쪽 서랍장
  s += box(x + w - 7.4, y + d - 6.6, 6.4, 5.4, DESK_H - 2.4, 0, { t: '#EBD2B4', l: '#DDBB96', r: '#CFAA83' });
  s += poly([[x + w - 6.6, y + d - 6.5, DESK_H - 5.4], [x + w - 1.8, y + d - 6.5, DESK_H - 5.4], [x + w - 1.8, y + d - 6.5, DESK_H - 4.4], [x + w - 6.6, y + d - 6.5, DESK_H - 4.4]], '#C9A47E');
  s += poly([[x + w - 6.6, y + d - 6.5, DESK_H - 8.6], [x + w - 1.8, y + d - 6.5, DESK_H - 8.6], [x + w - 1.8, y + d - 6.5, DESK_H - 7.6], [x + w - 6.6, y + d - 6.5, DESK_H - 7.6]], '#C9A47E');
  // 상판 + 앞 널
  s += box(x, y, w, d, 1.6, DESK_H - 1.6, WOOD);
  s += poly([[x, y + d, DESK_H - 1.6], [x + w, y + d, DESK_H - 1.6], [x + w, y + d, DESK_H - 3.0], [x, y + d, DESK_H - 3.0]], '#D9B38B');
  s += poly([[x, y, DESK_H], [x + w, y, DESK_H], [x + w, y + d, DESK_H], [x, y + d, DESK_H]], 'none',
    'stroke="#FFF6E6" stroke-width="1.1" opacity=".95"');
  return s;
}

function laptop(x, y, w, z0, accent) {
  const d = 5.2;
  const z1 = z0 + 4.9;
  const back = 1.9;
  const yb = y + 1.4;
  let s = '';
  s += box(x, y + 1.4, w, d, 0.55, z0, { t: '#E9EDF5', l: '#CDD4E1', r: '#BEC6D4' });
  s += box(x + 1.8, y + 4.2, w - 3.6, 1.5, 0.16, z0 + 0.55, { t: '#F5F8FC', l: '#E6EBF4', r: '#DEE4EE' });
  s += poly([[x, yb, z0 + 0.55], [x + w, yb, z0 + 0.55], [x + w, yb - back, z1], [x, yb - back, z1]], 'url(#lidGrad)');
  s += poly([[x, yb - back, z1], [x + w, yb - back, z1], [x + w, yb - back - 0.7, z1 - 0.4], [x, yb - back - 0.7, z1 - 0.4]], '#C6D0E0');
  s += poly([[x + 0.6, yb - back, z1 - 0.15], [x + w - 0.6, yb - back, z1 - 0.15], [x + w - 0.6, yb - back, z1 - 0.8], [x + 0.6, yb - back, z1 - 0.8]], '#CFE8FF', 'class="seam"');
  const [sx, sy] = P(x + w * 0.5, yb - back * 0.5, z0 + 2.1);
  s += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="3.4" fill="${accent}" opacity=".92"/>`;
  s += `<path d="M ${f1(sx - 1.6)} ${f1(sy)} l 1.4 -1.6 l 1.6 1.8" fill="none" stroke="#fff" stroke-width=".8" opacity=".85"/>`;
  return s;
}

function mug(wx, wy, wz, color) {
  const [px, py] = P(wx, wy, wz);
  return `<g transform="translate(${f1(px)},${f1(py)})" class="mug">
    <ellipse cx="0" cy="0" rx="7.4" ry="3.3" fill="#6B4A33" opacity=".14"/>
    <path d="M 6.4 -9 q 5.2 .6 4.4 4.6 q -.7 3.8 -5 3.2" fill="none" stroke="${mix(color, '#000', 0.08)}" stroke-width="2" stroke-linecap="round"/>
    <path d="M -6.6 -13 L -5.8 -1.4 Q 0 1.6 5.8 -1.4 L 6.6 -13 Z" fill="${color}"/>
    <ellipse cx="0" cy="-13" rx="6.6" ry="2.9" fill="${mix(color, '#fff', 0.35)}"/>
    <ellipse cx="0" cy="-12.6" rx="4.9" ry="1.9" fill="#8A5A3C"/>
    <g class="steam">
      <path d="M -2 -15 C -5 -21 -1 -24 -3 -30" stroke="#fff" stroke-width="1.5" fill="none" opacity=".55" stroke-linecap="round"/>
      <path d="M 2.4 -15 C 5 -20 1.6 -24 3.4 -29" stroke="#fff" stroke-width="1.3" fill="none" opacity=".4" stroke-linecap="round"/>
    </g>
  </g>`;
}

function papers(wx, wy, wz) {
  const a = P(wx, wy, wz);
  const w = 8.4;
  const d = 5.6;
  return `<g>
    ${poly([[wx, wy, wz], [wx + w, wy, wz], [wx + w, wy + d, wz], [wx, wy + d, wz]], '#FFFDF8', 'stroke="#E6D6C4" stroke-width=".6"')}
    ${poly([[wx + 0.6, wy + 0.6, wz + 0.7], [wx + w - 0.4, wy + 0.4, wz + 0.7], [wx + w - 0.4, wy + d - 0.4, wz + 0.7], [wx + 0.6, wy + d - 0.4, wz + 0.7]], '#FFFFFF', 'stroke="#EADCCB" stroke-width=".6"')}
    <path d="M ${f1(a[0] + 2.4)} ${f1(a[1] - 3.6)} l 4.4 1.6 M ${f1(a[0] + 4.4)} ${f1(a[1] - 4.4)} l 3.4 1.4" stroke="#E2CFB9" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}

function giftBox(wx, wy, wz, size = 16, c = BERRY, ribbon = '#FFF3E4') {
  const [px, py] = P(wx, wy, wz);
  const h = size * 1.05;
  return `<g transform="translate(${f1(px)},${f1(py)})">
    <ellipse cx="0" cy="1" rx="${f1(size * 0.62)}" ry="${f1(size * 0.22)}" fill="#6B4A33" opacity=".14"/>
    <path d="M ${f1(-size / 2)} 0 L ${f1(size / 2)} 0 L ${f1(size / 2)} ${f1(-h)} L ${f1(-size / 2)} ${f1(-h)} Z" fill="${c}"/>
    <path d="M ${f1(size * 0.18)} 0 L ${f1(size * 0.18)} ${f1(-h)} L ${f1(size * 0.42)} ${f1(-h)} L ${f1(size * 0.42)} 0 Z" fill="${ribbon}" opacity=".92"/>
    <path d="M ${f1(-size / 2)} ${f1(-h * 0.55)} L ${f1(size / 2)} ${f1(-h * 0.55)} L ${f1(size / 2)} ${f1(-h * 0.42)} L ${f1(-size / 2)} ${f1(-h * 0.42)} Z" fill="${ribbon}" opacity=".92"/>
    <path d="M ${f1(-size * 0.1)} ${f1(-h)} q ${f1(-size * 0.34)} ${f1(-size * 0.3)} ${f1(-size * 0.05)} ${f1(-size * 0.16)} q ${f1(size * 0.1)} ${f1(size * 0.06)} ${f1(size * 0.05)} ${f1(size * 0.14)} Z" fill="${ribbon}"/>
    <path d="M ${f1(size * 0.1)} ${f1(-h)} q ${f1(size * 0.34)} ${f1(-size * 0.3)} ${f1(size * 0.05)} ${f1(-size * 0.16)} q ${f1(-size * 0.1)} ${f1(size * 0.06)} ${f1(-size * 0.05)} ${f1(size * 0.14)} Z" fill="${ribbon}"/>
  </g>`;
}

function miniTree(wx, wy, wz, h = 44) {
  const [px, py] = P(wx, wy, wz);
  const k = h / 44;
  const r = (v) => f1(v * k);
  return `<g transform="translate(${f1(px)},${f1(py)})" class="mini-tree">
    <ellipse cx="0" cy="0" rx="${r(13)}" ry="${r(4.6)}" fill="#6B4A33" opacity=".16"/>
    <rect x="${r(-3.2)}" y="${r(-6)}" width="${r(6.4)}" height="${r(6)}" fill="#C98A5E"/>
    <path d="M 0 ${r(-44)} L ${r(15)} ${r(-10)} Q ${r(6)} ${r(-6)} 0 ${r(-10)} Q ${r(-6)} ${r(-6)} ${r(-15)} ${r(-10)} Z" fill="${PINE}"/>
    <path d="M 0 ${r(-40)} L ${r(9)} ${r(-24)} Q ${r(3)} ${r(-21)} 0 ${r(-24)} Q ${r(-3)} ${r(-21)} ${r(-9)} ${r(-24)} Z" fill="${PINE_2}" opacity=".65"/>
    <circle cx="${r(-4)}" cy="${r(-18)}" r="${r(1.8)}" fill="${GOLD}"/>
    <circle cx="${r(5)}" cy="${r(-13)}" r="${r(1.7)}" fill="${BERRY}"/>
    <circle cx="${r(-2)}" cy="${r(-27)}" r="${r(1.5)}" fill="#FFF3E4"/>
    <path d="M 0 ${r(-47)} l ${r(1.8)} ${r(4)} l ${r(4.2)} .2 l ${r(-3.3)} ${r(2.7)} l ${r(1.2)} ${r(4)} l ${r(-3.9)} ${r(-2.4)} l ${r(-3.9)} ${r(2.4)} l ${r(1.2)} ${r(-4)} l ${r(-3.3)} ${r(-2.7)} l ${r(4.2)} ${r(-.2)} Z" fill="${GOLD}"/>
  </g>`;
}

function plant(x, y, s = 1, bloom = false) {
  const [bx, by] = P(x, y, 0);
  const pw = 13 * s;
  const ph = 11 * s;
  const leaves = [
    [-11, -19, -34, '#7FCA9B'],
    [11, -21, 32, '#6CB98A'],
    [-3, -31, -12, '#93D8AC'],
    [7, -35, 15, '#78C293'],
    [-14, -31, -22, '#63B183'],
    [1, -41, 3, '#86CFA0'],
  ];
  const leafSvg = leaves
    .map(([dx, dy, a, c]) => {
      const cx = dx * s, cy = dy * s, rx = 6.6 * s, ry = 12.5 * s;
      return `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"
        transform="rotate(${a} ${f1(cx)} ${f1(cy)})" opacity=".96"/>`;
    })
    .join('');
  const berries = bloom
    ? `<circle cx="${f1(-7 * s)}" cy="${f1(-24 * s)}" r="${f1(2.6 * s)}" fill="${BERRY}"/>
       <circle cx="${f1(6 * s)}" cy="${f1(-32 * s)}" r="${f1(2.2 * s)}" fill="${BERRY}"/>
       <circle cx="${f1(1 * s)}" cy="${f1(-19 * s)}" r="${f1(2 * s)}" fill="${BERRY}"/>`
    : '';
  return `<g class="plant" transform="translate(${f1(bx)},${f1(by)})">
    <ellipse cx="0" cy="0" rx="${f1(pw * 0.95)}" ry="${f1(pw * 0.32)}" fill="#6B4A33" opacity=".14"/>
    <g class="leaf-sway">${leafSvg}${berries}</g>
    <path d="M ${f1(-pw / 2)} 0 L ${f1(pw / 2)} 0 L ${f1(pw * 0.36)} ${f1(-ph)} L ${f1(-pw * 0.36)} ${f1(-ph)} Z" fill="#EDBFA8"/>
    <path d="M ${f1(-pw / 2)} 0 L ${f1(pw / 2)} 0 L ${f1(pw * 0.44)} ${f1(-ph * 0.2)} L ${f1(-pw * 0.44)} ${f1(-ph * 0.2)} Z" fill="#E3AC92" opacity=".85"/>
    <ellipse cx="0" cy="${f1(-ph)}" rx="${f1(pw * 0.46)}" ry="${f1(pw * 0.15)}" fill="#D9977C"/>
  </g>`;
}

function lamp(x, y, z) {
  const [sx, sy] = P(x, y, z);
  return `<g>
    <circle class="lamp-glow" cx="${f1(sx)}" cy="${f1(sy + 10)}" r="122" fill="url(#lampGlow)" style="mix-blend-mode:screen"/>
    <path d="M ${f1(sx)} -34 L ${f1(sx)} ${f1(sy - 10)}" stroke="#D8C2B4" stroke-width="1.6"/>
    <path d="M ${f1(sx - 19)} ${f1(sy)} Q ${f1(sx)} ${f1(sy - 20)} ${f1(sx + 19)} ${f1(sy)} Z" fill="#FFF8F1" stroke="#F0DBCB" stroke-width="1"/>
    <ellipse cx="${f1(sx)}" cy="${f1(sy + 1)}" rx="19" ry="5" fill="#FFF1DA"/>
    <ellipse cx="${f1(sx)}" cy="${f1(sy + 2)}" rx="7" ry="3" fill="#FFE3B0"/>
  </g>`;
}

/* ── 크리스마스 트리 (빌보드) ── */
function firTier(apexY, baseY, hw) {
  const n = 5;
  const seg = (hw * 2) / n;
  let d = `M 0 ${f1(apexY)} Q ${f1(hw * 0.55)} ${f1((apexY + baseY) / 2)} ${f1(hw)} ${f1(baseY)}`;
  for (let i = 0; i < n; i++) {
    const x1 = hw - seg * (i + 1);
    const x2 = hw - seg * (i + 0.5);
    d += ` Q ${f1(x2)} ${f1(baseY + 7)} ${f1(x1)} ${f1(baseY)}`;
  }
  d += ` Q ${f1(-hw * 0.55)} ${f1((apexY + baseY) / 2)} 0 ${f1(apexY)} Z`;
  return d;
}

function starPath(cx, cy, r) {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.44 : r;
    p += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ' ' + f1(cy + Math.sin(a) * rr) + ' ';
  }
  return p + 'Z';
}

function christmasTree(wx, wy, H = 208) {
  const [bx, by] = P(wx, wy, 0);
  const k = H / 208;
  const r = (v) => f1(v * k);
  const orn = [
    [-38, -62, 4.4, BERRY], [-18, -48, 3.8, GOLD], [12, -52, 4.2, '#FFF3E4'], [34, -66, 3.8, BERRY],
    [-26, -86, 3.8, GOLD], [4, -92, 4.2, BERRY], [24, -100, 3.6, '#FFF3E4'], [-10, -112, 3.6, GOLD],
    [14, -122, 3.8, BERRY], [-2, -138, 3.2, '#FFF3E4'], [30, -84, 3.2, GOLD], [-32, -104, 3.2, '#FFF3E4'],
  ];
  const bulbs = [
    [-44, -44], [-10, -40], [22, -46], [-34, -74], [8, -70], [36, -78],
    [-22, -98], [16, -96], [-6, -118], [22, -116], [0, -134],
  ];
  return `<g class="tree" transform="translate(${f1(bx)},${f1(by)})">
    <ellipse cx="0" cy="0" rx="${r(74)}" ry="${r(24)}" fill="#6B4A33" opacity=".18"/>
    <ellipse class="tree-glow" cx="0" cy="${r(-96)}" rx="${r(96)}" ry="${r(104)}" fill="url(#treeGlow)"/>
    <path d="M ${r(-27)} 0 L ${r(27)} 0 L ${r(21)} ${r(-30)} L ${r(-21)} ${r(-30)} Z" fill="#C98A5E"/>
    <path d="M ${r(-27)} 0 L ${r(27)} 0 L ${r(25)} ${r(-6)} L ${r(-25)} ${r(-6)} Z" fill="#B87A4F" opacity=".7"/>
    <path d="M ${r(-8)} ${r(-30)} L ${r(8)} ${r(-30)} L ${r(6)} ${r(-40)} L ${r(-6)} ${r(-40)} Z" fill="#8A5A3C"/>
    <path d="${firTier(-96 * k, -34 * k, 66 * k)}" fill="url(#treeGrad)"/>
    <path d="${firTier(-142 * k, -84 * k, 50 * k)}" fill="url(#treeGrad)"/>
    <path d="${firTier(-180 * k, -126 * k, 34 * k)}" fill="url(#treeGrad)"/>
    <path d="${firTier(-70 * k, -34 * k, 46 * k)}" fill="#FFFFFF" opacity=".06"/>
    ${orn.map(([ox, oy, rr, c], i) => `<g class="orn" style="animation-delay:${(i * 0.37).toFixed(2)}s">
      <circle cx="${r(ox)}" cy="${r(oy)}" r="${r(rr)}" fill="${c}"/>
      <circle cx="${r(ox - rr * 0.3)}" cy="${r(oy - rr * 0.35)}" r="${r(rr * 0.32)}" fill="#fff" opacity=".7"/>
    </g>`).join('')}
    ${bulbs.map(([ox, oy], i) => `<g class="bulb-g" style="animation-delay:${(i * 0.5).toFixed(1)}s">
      <circle cx="${r(ox)}" cy="${r(oy)}" r="${r(7)}" fill="url(#bulbGlow)"/>
      <circle cx="${r(ox)}" cy="${r(oy)}" r="${r(1.9)}" fill="#FFF1C4"/>
    </g>`).join('')}
    <path d="M ${r(-46)} ${r(-56)} Q ${r(-14)} ${r(-46)} ${r(12)} ${r(-58)} Q ${r(30)} ${r(-66)} ${r(44)} ${r(-58)}" fill="none" stroke="${GOLD}" stroke-width="${f1(1.4 * k)}" opacity=".55"/>
    <path d="M ${r(-34)} ${r(-100)} Q ${r(-6)} ${r(-90)} ${r(18)} ${r(-102)} Q ${r(28)} ${r(-106)} ${r(34)} ${r(-104)}" fill="none" stroke="${GOLD}" stroke-width="${f1(1.2 * k)}" opacity=".45"/>
    <g class="star-wrap">
      <circle cx="0" cy="${r(-196)}" r="${r(20)}" fill="url(#starGlow)"/>
      <path d="${starPath(0, -196 * k, 13 * k)}" fill="url(#starGrad)"/>
    </g>
  </g>`;
}

/* ── 벽 가랜드 + 요정 조명 ── */
function garland(side, u0, u1, v, drop = 9, seed = 0) {
  const n = 6;
  const seg = (u1 - u0) / n;
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(wallPoint(side, u0 + seg * i, v));
  let d = `M ${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    d += ` Q ${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + drop)} ${f1(b[0])} ${f1(b[1])}`;
  }
  let s = `<path d="${d}" stroke="${PINE_2}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".92"/>`;
  s += `<path d="${d}" stroke="#3E9A6F" stroke-width="1.5" fill="none" stroke-linecap="round" transform="translate(0,-1.7)" opacity=".9"/>`;
  const cols = [GOLD, BERRY, '#FFF3E4', '#8FE3BE'];
  for (let i = 0; i <= n; i++) {
    const a = pts[i];
    s += `<circle cx="${f1(a[0])}" cy="${f1(a[1] + 2)}" r="3.4" fill="${PINE}" opacity=".9"/>`;
    s += `<path d="M ${f1(a[0])} ${f1(a[1] + 2)} l -4 5 l 8 0 Z" fill="${PINE_2}" opacity=".9"/>`;
  }
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 + drop * 0.55;
    const c = cols[(i + seed) % cols.length];
    s += `<g class="bulb-g" style="animation-delay:${(0.4 * ((i + seed) % 5)).toFixed(1)}s">
      <path d="M ${f1(mx)} ${f1(my)} l 0 6" stroke="${mix(PINE_2, '#ffffff', 0.2)}" stroke-width="1"/>
      <circle cx="${f1(mx)}" cy="${f1(my + 9)}" r="6.5" fill="url(#bulbGlow)"/>
      <circle cx="${f1(mx)}" cy="${f1(my + 9)}" r="2.5" fill="${c}"/>
    </g>`;
  }
  return s;
}

function wreath(cx, cy, r = 26) {
  const needles = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    needles.push(`<ellipse cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}" rx="5.4" ry="3.2"
      fill="${i % 2 ? PINE : PINE_2}" transform="rotate(${f1((a * 180) / Math.PI)} ${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)})"/>`);
  }
  return `<g transform="translate(${f1(cx)},${f1(cy)})">
    ${needles.join('')}
    <circle cx="0" cy="0" r="${f1(r - 4)}" fill="none" stroke="${PINE_2}" stroke-width="4" opacity=".55"/>
    <circle cx="${f1(-r * 0.5)}" cy="${f1(-r * 0.6)}" r="3" fill="${BERRY}"/>
    <circle cx="${f1(r * 0.55)}" cy="${f1(-r * 0.4)}" r="2.6" fill="${GOLD}"/>
    <circle cx="${f1(r * 0.2)}" cy="${f1(r * 0.72)}" r="2.8" fill="${BERRY}"/>
    <path d="M 0 ${f1(r * 0.86)} q -11 3 -12 -5 q 8 -1 12 5 Z" fill="${BERRY}"/>
    <path d="M 0 ${f1(r * 0.86)} q 11 3 12 -5 q -8 -1 -12 5 Z" fill="${mix(BERRY, '#000', 0.12)}"/>
    <circle cx="0" cy="${f1(r * 0.86)}" r="2.6" fill="${mix(BERRY, '#000', 0.2)}"/>
  </g>`;
}

/* ────────────────────────────────────────────────
   4. 유리방 파티션 (클로드 1인실)
   ──────────────────────────────────────────────── */
function glassRoom() {
  const GH = 42;
  let g = '';
  g += poly([[32, 0, 0], [32, 56, 0], [32, 56, GH], [32, 0, GH]], 'url(#glassGrad)');
  g += poly([[0, 56, 0], [32, 56, 0], [32, 56, GH], [0, 56, GH]], 'url(#glassGrad)');
  /* 하단 턱 + 상단 캡 */
  g += poly([[32, 0, 0], [32, 56, 0], [32, 56, 2.6], [32, 0, 2.6]], '#D9B49C');
  g += poly([[0, 56, 0], [32, 56, 0], [32, 56, 2.6], [0, 56, 2.6]], '#D9B49C');
  g += poly([[32, 0, GH], [32, 56, GH], [32, 56, GH - 2.2], [32, 0, GH - 2.2]], '#D9B49C');
  g += poly([[0, 56, GH], [32, 56, GH], [32, 56, GH - 2.2], [0, 56, GH - 2.2]], '#D9B49C');
  const frame = 'stroke="#D9B49C" stroke-width="2.6" stroke-linecap="round" fill="none"';
  g += line3([32, 0, GH], [32, 56, GH], frame);
  g += line3([0, 56, GH], [32, 56, GH], frame);
  [14, 28, 42].forEach((py) => {
    g += line3([32, py, 0], [32, py, GH], 'stroke="#E7C6AF" stroke-width="2"');
  });
  [14, 28].forEach((px) => {
    g += line3([px, 56, 0], [px, 56, GH], 'stroke="#E7C6AF" stroke-width="2"');
  });
  g += line3([32, 0, 0], [32, 0, GH], 'stroke="#E7C6AF" stroke-width="2.6"');
  g += line3([32, 56, 0], [32, 56, GH], 'stroke="#E7C6AF" stroke-width="2.6"');
  g += line3([0, 56, 0], [0, 56, GH], 'stroke="#E7C6AF" stroke-width="2.6"');
  // 손잡이
  const hd = P(24, 56, 20);
  g += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="2.2" fill="#C79A74"/>`;
  // 유리 반사
  g += poly([[32, 6, 6], [32, 20, 6], [32, 12, 38], [32, 2, 38]], '#FFFFFF', 'opacity=".45"');
  g += poly([[32, 26, 6], [32, 33, 6], [32, 27, 38], [32, 20, 38]], '#FFFFFF', 'opacity=".32"');
  g += poly([[6, 56, 4], [18, 56, 4], [11, 56, 36], [3, 56, 36]], '#FFFFFF', 'opacity=".3"');
  return g;
}

/* ────────────────────────────────────────────────
   5. 치와와 캐릭터
   ──────────────────────────────────────────────── */
const FUR = '#F9E6CA';
const FUR_2 = '#EFD3AC';
const EAR = '#F1D8B7';
const MUZZLE = '#FFFFFF';
const INK = '#3E2B2C';
const NOSE = '#4A3138';
const PINK = '#F7AEB8';

const HEAD_PATH = 'M -30 -4 C -30 -24 -17 -31 0 -31 C 17 -31 30 -24 30 -4 C 30 12 21 26 0 26 C -21 26 -30 12 -30 -4 Z';
const EAR_PATH = 'M -12 -17 C -23 -23 -37 -40 -36 -53 C -35 -59 -29 -60 -24 -54 C -15 -44 -8 -30 -5 -20 Z';
const EAR_INNER = 'M -13 -21 C -21 -28 -32 -41 -31 -49 C -30 -52 -27 -52 -24 -48 C -16 -39 -11 -29 -8 -23 Z';

function eyeGroup(L, i) {
  const open = L.eyesClosed
    ? `<path d="M -17 -1 q 4.6 3.6 9.2 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
       <path d="M 7.8 -1 q 4.6 3.6 9.2 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    : `<g class="eyes" style="animation-delay:${(i * 0.9 + 1.2).toFixed(1)}s">
        <ellipse cx="-13" cy="-3" rx="6.4" ry="7.6" fill="${INK}"/>
        <ellipse cx="13" cy="-3" rx="6.4" ry="7.6" fill="${INK}"/>
        <circle cx="-15" cy="-5.6" r="2.5" fill="#fff"/>
        <circle cx="11" cy="-5.6" r="2.5" fill="#fff"/>
        <circle cx="-11" cy="-0.4" r="1.2" fill="#fff" opacity=".8"/>
        <circle cx="15" cy="-0.4" r="1.2" fill="#fff" opacity=".8"/>
      </g>`;
  return open;
}

function headSVG(L, i) {
  const hood = L.hat === 'hood'
    ? `<ellipse cx="0" cy="-10" rx="46" ry="45" fill="${L.hatCol}"/>
       <ellipse cx="0" cy="-10" rx="46" ry="45" fill="none" stroke="${mix(L.hatCol, '#000', 0.1)}" stroke-width="1.2" opacity=".5"/>
       <path d="M -36 6 C -44 -20 -33 -44 0 -45 C 33 -44 44 -20 36 6" fill="none" stroke="#FFF8EE" stroke-width="6" stroke-linecap="round" opacity=".96"/>`
    : '';
  const tongue = L.tongue
    ? `<g class="tongue"><path d="M -3.6 17.6 q 3.6 9.4 7.2 0 q -3.6 3.4 -7.2 0 Z" fill="#F98DA0"/>
       <path d="M 0 18.6 L 0 23.6" stroke="#E06E86" stroke-width=".9"/></g>`
    : '';
  const glasses = L.glasses
    ? `<g class="glasses" fill="none" stroke="#6C5647" stroke-width="1.5" opacity=".92">
        <circle cx="-13" cy="-3" r="10.6"/><circle cx="13" cy="-3" r="10.6"/>
        <path d="M -2.4 -3 L 2.4 -3"/><path d="M -23.6 -4 L -29 -7"/><path d="M 23.6 -4 L 29 -7"/>
        <path d="M -18.6 -9 q 5 -4 10 -1" stroke="#fff" stroke-width="1.6" opacity=".6"/>
      </g>`
    : '';
  return `<g class="head">
    ${hood}
    <g class="ear ear-l"><path d="${EAR_PATH}" fill="${EAR}"/><path d="${EAR_INNER}" fill="${PINK}" opacity=".9"/></g>
    <g class="ear ear-r" transform="scale(-1,1)"><path d="${EAR_PATH}" fill="${EAR}"/><path d="${EAR_INNER}" fill="${PINK}" opacity=".9"/></g>
    <path d="${HEAD_PATH}" fill="${FUR}"/>
    <path d="${HEAD_PATH}" fill="url(#headShade)" opacity=".55"/>
    <path d="M -12 -27 q 4 -7 8 -1 q 3 -6 7 1" fill="none" stroke="${FUR_2}" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="-12.4" cy="-13.6" rx="5.4" ry="2.5" fill="${FUR_2}" opacity=".5" transform="rotate(-10 -12.4 -13.6)"/>
    <ellipse cx="12.4" cy="-13.6" rx="5.4" ry="2.5" fill="${FUR_2}" opacity=".5" transform="rotate(10 12.4 -13.6)"/>
    ${eyeGroup(L, i)}
    ${glasses}
    <ellipse cx="0" cy="12" rx="19" ry="13.2" fill="${MUZZLE}" opacity=".8"/>
    <ellipse cx="-5.4" cy="16.2" rx="7.4" ry="6.3" fill="${MUZZLE}"/>
    <ellipse cx="5.4" cy="16.2" rx="7.4" ry="6.3" fill="${MUZZLE}"/>
    <path d="M -9 20.6 Q 0 22.4 9 20.6" fill="none" stroke="${FUR_2}" stroke-width="1.1" opacity=".55"/>
    <path d="M -4.0 9.2 Q 0 7.0 4.0 9.2 Q 2.9 13.4 0 14.4 Q -2.9 13.4 -4.0 9.2 Z" fill="${NOSE}"/>
    <ellipse cx="-1.2" cy="9.4" rx="1.5" ry="1" fill="#fff" opacity=".55"/>
    <path d="M 0 14.6 L 0 16.8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M 0 16.8 Q -2.6 20 -5.6 17.6 M 0 16.8 Q 2.6 20 5.6 17.6" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    ${tongue}
    <ellipse cx="-21.8" cy="9.6" rx="6" ry="3.6" fill="#FF9FAE" opacity=".4"/>
    <ellipse cx="21.8" cy="9.6" rx="6" ry="3.6" fill="#FF9FAE" opacity=".4"/>
  </g>`;
}

function hatSVG(L) {
  const c = L.hatCol;
  const w = mix(c, '#ffffff', 0.6);
  const d = mix(c, '#000000', 0.14);
  if (L.hat === 'santa') {
    return `<g class="hat">
      <path d="M -27 -19 C -26 -45 -13 -57 3 -59 C 20 -56 28 -41 27 -19 Z" fill="${c}"/>
      <path d="M 3 -59 C 16 -65 30 -61 34 -51 C 37 -44 31 -40 26 -45 C 20 -51 12 -54 3 -54 Z" fill="${c}"/>
      <path d="M -30 -21 C -18 -31 18 -31 30 -21 L 28 -11 C 16 -19 -16 -19 -28 -11 Z" fill="#FFF7EE"/>
      <path d="M -30 -21 C -18 -31 18 -31 30 -21 L 28 -11 C 16 -19 -16 -19 -28 -11 Z" fill="none" stroke="#EFDFCD" stroke-width=".9"/>
      <circle cx="35" cy="-50" r="8.6" fill="#FFF7EE"/>
      <circle cx="33" cy="-52.4" r="3" fill="#fff"/>
    </g>`;
  }
  if (L.hat === 'beanie') {
    return `<g class="hat">
      <path d="M -31 -19 C -31 -46 -17 -57 0 -57 C 17 -57 31 -46 31 -19 Z" fill="${c}"/>
      <path d="M -31 -24 C -20 -31 20 -31 31 -24 L 30 -13 C 18 -20 -18 -20 -30 -13 Z" fill="${d}"/>
      <path d="M -20 -50 C -14 -55 -6 -56 0 -56" stroke="${w}" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M -9 -40 C -6 -34 -6 -28 -7 -23" stroke="${mix(c, '#000', 0.1)}" stroke-width="1.3" fill="none" opacity=".6"/>
      <path d="M 9 -40 C 6 -34 6 -28 7 -23" stroke="${mix(c, '#000', 0.1)}" stroke-width="1.3" fill="none" opacity=".6"/>
      <g class="pom"><circle cx="0" cy="-59" r="9.2" fill="${L.pom}"/><circle cx="-2.6" cy="-61.6" r="3.4" fill="#fff" opacity=".6"/></g>
    </g>`;
  }
  if (L.hat === 'knit') {
    return `<g class="hat">
      <path d="M -30 -18 C -30 -48 -16 -60 0 -60 C 16 -60 30 -48 30 -18 Z" fill="${c}"/>
      <path d="M -30 -18 C -22 -24 22 -24 30 -18 L 30 -8 C 20 -14 -20 -14 -30 -8 Z" fill="${d}"/>
      <path d="M -30 -30 C -20 -36 20 -36 30 -30" stroke="${w}" stroke-width="2.4" fill="none" opacity=".65"/>
      <path d="M -22 -46 L -16 -20 M -10 -54 L -6 -22 M 4 -55 L 4 -22 M 16 -50 L 12 -22" stroke="${mix(c, '#000', 0.1)}" stroke-width="1.4" opacity=".5"/>
      <g class="pom"><circle cx="0" cy="-62" r="10" fill="${L.pom}"/><circle cx="-3" cy="-65" r="3.8" fill="#fff" opacity=".65"/></g>
    </g>`;
  }
  if (L.hat === 'earmuffs') {
    return `<g class="hat">
      <path d="M -30 -17 C -30 -53 30 -53 30 -17" fill="none" stroke="${d}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M -30 -17 C -30 -53 30 -53 30 -17" fill="none" stroke="${mix(c, '#fff', 0.25)}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
      <circle cx="-30" cy="-15" r="11.6" fill="${c}"/><circle cx="-32.6" cy="-18.4" r="4.4" fill="${w}" opacity=".7"/>
      <circle cx="30" cy="-15" r="11.6" fill="${c}"/><circle cx="27.4" cy="-18.4" r="4.4" fill="${w}" opacity=".7"/>
    </g>`;
  }
  return '';
}

function chairBack(L) {
  return `<g class="chair-back">
    <rect x="-38" y="-116" width="76" height="76" rx="24" fill="${mix(L.chair, L.outer, 0.16)}"/>
    <rect x="-38" y="-116" width="76" height="76" rx="24" fill="none" stroke="${mix(L.chair, '#8A6B57', 0.22)}" stroke-width="1.2"/>
    <rect x="-31" y="-109" width="62" height="60" rx="19" fill="${mix(L.chair, '#ffffff', 0.45)}" opacity=".8"/>
  </g>`;
}

function torso(L) {
  return `<g class="torso">
    <path d="M -26 -64 C -34 -54 -36 -30 -30 -6 C -22 2 22 2 30 -6 C 36 -30 34 -54 26 -64 C 12 -73 -12 -73 -26 -64 Z" fill="${L.outer}"/>
    <path d="M -26 -64 C -34 -54 -36 -30 -30 -6 C -24 1 -8 3 0 3 C -2 -26 -4 -52 -8 -70 Z" fill="${mix(L.outer, '#ffffff', 0.16)}" opacity=".75"/>
    <path d="M -32 -50 Q 0 -43 32 -50" stroke="${mix(L.outer, '#000000', 0.1)}" stroke-width="1.4" fill="none"/>
    <path d="M -33 -34 Q 0 -27 33 -34" stroke="${mix(L.outer, '#000000', 0.1)}" stroke-width="1.4" fill="none"/>
    <path d="M -32 -18 Q 0 -11 32 -18" stroke="${mix(L.outer, '#000000', 0.1)}" stroke-width="1.4" fill="none"/>
    <path d="M 0 -66 L 0 2" stroke="${mix(L.outer, '#000000', 0.13)}" stroke-width="1.5"/>
    <circle cx="0" cy="-58" r="2.2" fill="${mix(L.outer, '#ffffff', 0.5)}"/>
    <path d="M -22 -68 C -10 -60 10 -60 22 -68" stroke="${mix(L.outer, '#ffffff', 0.32)}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  </g>`;
}

function scarf(L) {
  return `<g class="scarf">
    <path d="M -25 -70 C -12 -63 12 -63 25 -70 L 27 -59 C 12 -52 -12 -52 -27 -59 Z" fill="${L.scarf}"/>
    <path d="M -25 -70 C -12 -63 12 -63 25 -70 L 26 -66 C 12 -59 -12 -59 -26 -66 Z" fill="${mix(L.scarf, '#ffffff', 0.3)}" opacity=".7"/>
    <path d="M 15 -61 L 26 -47 L 16 -43 L 7 -57 Z" fill="${L.scarf}"/>
    <path d="M 15 -61 L 26 -47 L 16 -43 L 7 -57 Z" fill="${mix(L.scarf, '#000000', 0.1)}" opacity=".35"/>
    <path d="M 22 -46 L 24 -41 M 19 -45 L 20 -40" stroke="${mix(L.scarf, '#000000', 0.16)}" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}

function pawsOnDesk(e) {
  const L = e.look;
  const { x, y, d, w } = e.desk;
  const cx = x + w / 2;
  const ky = y + d - 6.2;
  let s = '';
  [-1, 1].forEach((side, idx) => {
    const a = P(cx + side * 6.4, y + 3.0, DESK_H + 0.4);
    const b = P(cx + side * 4.2, ky, DESK_H + 0.4);
    s += `<path d="M ${f1(a[0])} ${f1(a[1])} L ${f1(b[0])} ${f1(b[1])}" stroke="${mix(L.outer, '#6B4A33', 0.22)}" stroke-width="5.8" stroke-linecap="round" opacity=".26" transform="translate(0,2)"/>`;
    s += `<path d="M ${f1(a[0])} ${f1(a[1])} L ${f1(b[0])} ${f1(b[1])}" stroke="${L.outer}" stroke-width="5.6" stroke-linecap="round"/>`;
    s += `<path d="M ${f1(a[0] + 1.4)} ${f1(a[1] - 0.6)} L ${f1(b[0] + 1.2)} ${f1(b[1] - 0.8)}" stroke="${mix(L.outer, '#ffffff', 0.26)}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>`;
    s += `<g class="paw paw-${side < 0 ? 'l' : 'r'}" style="animation-delay:${(idx * 0.31).toFixed(2)}s">
      <ellipse cx="${f1(b[0])}" cy="${f1(b[1] - 0.4)}" rx="6.6" ry="4.6" fill="${mix(L.outer, '#ffffff', 0.3)}"/>
      <ellipse cx="${f1(b[0])}" cy="${f1(b[1] - 4.6)}" rx="5.6" ry="4.4" fill="${L.mitten}"/>
      <ellipse cx="${f1(b[0] - 1.6)}" cy="${f1(b[1] - 6.2)}" rx="2.3" ry="1.6" fill="#fff" opacity=".45"/>
      <path d="M ${f1(b[0] - 2.6)} ${f1(b[1] - 2.6)} L ${f1(b[0] - 2.6)} ${f1(b[1] - 4.4)}" stroke="${mix(L.mitten, '#000000', 0.16)}" stroke-width=".9" stroke-linecap="round"/>
      <path d="M ${f1(b[0] + 0.6)} ${f1(b[1] - 2.4)} L ${f1(b[0] + 0.6)} ${f1(b[1] - 4.4)}" stroke="${mix(L.mitten, '#000000', 0.16)}" stroke-width=".9" stroke-linecap="round"/>
    </g>`;
  });
  return s;
}

function characterSVG(e, i) {
  const s = e.seat.s || 1;
  const [bx, by] = P(e.seat.x, e.seat.y, 0);
  const L = e.look;
  const tagW = 27 + [...e.name].length * 10.6;
  const tagY = -152 * s;

  return `<g class="employee" data-id="${e.id}" data-status="${e.status}"
      transform="translate(${f1(bx)},${f1(by)})" tabindex="0" role="button"
      aria-label="${e.name} · ${e.role} · ${STATUS_LABEL[e.status] || ''}">
    <ellipse class="ring" cx="0" cy="${f1(-90 * s)}" rx="${f1(58 * s)}" ry="${f1(58 * s)}" fill="none"
      stroke="${e.color}" stroke-width="2.2" stroke-dasharray="4 9" stroke-linecap="round"/>
    <ellipse cx="0" cy="2" rx="${f1(44 * s)}" ry="${f1(14 * s)}" fill="#6B4A33" opacity=".15"/>
    <g class="body" transform="scale(${s})">
      <g class="body-in">
        ${chairBack(L)}
        ${torso(L)}
        <g class="bob" style="animation-delay:${(i * 0.42).toFixed(2)}s;animation-duration:${(4.2 + i * 0.18).toFixed(2)}s">
          ${scarf(L)}
          <g transform="translate(0,-88)">${headSVG(L, i)}${hatSVG(L)}</g>
        </g>
        <g class="zzz" aria-hidden="true">
          <text x="30" y="-104" font-size="13" font-weight="800" fill="${mix(e.color, '#5B4E6B', 0.45)}">z</text>
          <text x="38" y="-118" font-size="16" font-weight="800" fill="${mix(e.color, '#5B4E6B', 0.35)}">z</text>
        </g>
      </g>
    </g>
    <g class="tag">
      <g class="tag-shell">
        <rect x="${f1(-tagW / 2)}" y="${f1(tagY)}" width="${f1(tagW)}" height="21" rx="10.5"
          fill="#FFFDF9" stroke="rgba(90,70,120,.14)" stroke-width="1"/>
        <circle class="tag-dot" cx="${f1(-tagW / 2 + 9.6)}" cy="${f1(tagY + 10.5)}" r="3.3" fill="${e.color}"/>
        <text x="${f1(-tagW / 2 + 17)}" y="${(tagY + 14.6).toFixed(1)}" font-size="11.2" font-weight="700"
          fill="#3A3150" letter-spacing="-0.03em">${e.name}</text>
      </g>
    </g>
    <rect class="employee-hit" x="${f1(-w2(s))}" y="${f1(tagY - 10)}" width="${f1(w2(s) * 2)}" height="${f1(-tagY + 20)}" rx="16"/>
  </g>`;
}

function w2(s) {
  return 62 * s;
}

/* ────────────────────────────────────────────────
   6. 사무실 신(scene) 조립
   ──────────────────────────────────────────────── */
function buildScene() {
  const early = [];
  const items = [];

  /* 바닥 그림자 · 슬라브 */
  early.push(`<ellipse cx="640" cy="640" rx="600" ry="250" fill="#C79E82" opacity=".22" filter="url(#blurBig)"/>`);
  early.push(poly([[0, 100, 0], [100, 100, 0], [100, 100, -11], [0, 100, -11]], '#DFBD9E'));
  early.push(poly([[100, 0, 0], [100, 100, 0], [100, 100, -11], [100, 0, -11]], '#D3AF90'));

  /* 바닥 */
  early.push(poly([[0, 0, 0], [100, 0, 0], [100, 100, 0], [0, 100, 0]], 'url(#floorGrad)'));

  /* 마루 널 */
  let planks = '';
  for (let i = 1; i < 14; i++) {
    const yy = (i * 100) / 14;
    const a = P(0, yy, 0);
    const b = P(100, yy, 0);
    planks += `M ${f1(a[0])} ${f1(a[1])} L ${f1(b[0])} ${f1(b[1])} `;
  }
  for (let i = 1; i < 9; i++) {
    const xx = (i * 100) / 9;
    const a = P(xx, 0, 0);
    const b = P(xx, 100, 0);
    planks += `M ${f1(a[0])} ${f1(a[1])} L ${f1(b[0])} ${f1(b[1])} `;
  }
  early.push(`<path d="${planks}" stroke="#CE9C6F" stroke-opacity=".13" stroke-width="1" fill="none"/>`);

  /* 벽 */
  early.push(poly([[0, 0, 0], [0, 100, 0], [0, 100, WALL_H], [0, 0, WALL_H]], '#F3D2B6'));
  early.push(poly([[0, 0, 0], [100, 0, 0], [100, 0, WALL_H], [0, 0, WALL_H]], '#FCEBDB'));
  /* 바닥 쪽 은은한 그림자 밴드 */
  early.push(poly([[0, 0, 9], [0, 100, 9], [0, 100, 22], [0, 0, 22]], '#E7BF9F', 'opacity=".5"'));
  early.push(poly([[0, 0, 9], [100, 0, 9], [100, 0, 22], [0, 0, 22]], '#F5D2BA', 'opacity=".55"'));
  /* 벽 상단 트림 */
  early.push(poly([[0, 0, WALL_H], [0, 100, WALL_H], [0, 100, WALL_H - 1.8], [0, 0, WALL_H - 1.8]], '#FFF9F3'));
  early.push(poly([[0, 0, WALL_H], [100, 0, WALL_H], [100, 0, WALL_H - 1.8], [0, 0, WALL_H - 1.8]], '#FFFBF6'));
  /* 걸레받이 + 난테 */
  early.push(poly([[0, 0, 0], [0, 100, 0], [0, 100, 2.4], [0, 0, 2.4]], '#E9C6B1'));
  early.push(poly([[0, 0, 0], [100, 0, 0], [100, 0, 2.4], [0, 0, 2.4]], '#EFD2BE'));
  early.push(poly([[0, 0, 2.4], [0, 100, 2.4], [0, 100, 9], [0, 0, 9]], '#EBC6A9'));
  early.push(poly([[0, 0, 2.4], [100, 0, 2.4], [100, 0, 9], [0, 0, 9]], '#F6D9C2'));
  early.push(poly([[0, 0, 9], [0, 100, 9], [0, 100, 9.9], [0, 0, 9.9]], '#FFF3E8'));
  early.push(poly([[0, 0, 9], [100, 0, 9], [100, 0, 9.9], [0, 0, 9.9]], '#FFF8F0'));

  /* 모서리 기둥 */
  early.push(box(0, 0, 5, 5, WALL_H + 1, 0, { t: '#F3D5C2', l: '#E9BFA9', r: '#DEB199' }));

  /* 왼쪽 벽 창 (눈 내리는 겨울 풍경) */
  early.push(`<g transform="${planeX(0)}" opacity="1">
    <rect x="3.4" y="5.4" width="47.2" height="39.2" rx="2" fill="#FFF6EC" stroke="#E7C5AC" stroke-width="2.6"/>
    <rect x="5.4" y="7.4" width="43.2" height="35.2" rx="1.4" fill="url(#winGrad)" stroke="#F3DCC9" stroke-width="1.4"/>
    <rect x="5.4" y="7.4" width="43.2" height="4" fill="#FFFFFF" opacity=".5"/>
    <circle cx="37" cy="15" r="3.8" fill="#FFF7E4" opacity=".95"/>
    <path d="M 4 34 Q 14 26 24 33 Q 34 27 50 33 L 50 44 L 4 44 Z" fill="#EAF4FB" opacity=".95"/>
    <path d="M 11 33 L 15 22 L 19 33 Z" fill="#8FB9A8" opacity=".8"/>
    <path d="M 21 33 L 26 17 L 31 33 Z" fill="#7FAE9C" opacity=".85"/>
    <path d="M 34 33 L 38 24 L 42 33 Z" fill="#8FB9A8" opacity=".65"/>
    <rect x="5.4" y="25.4" width="43.2" height="1.2" fill="#F3DCC9"/>
    <rect x="20.4" y="7.4" width="1.2" height="35.2" fill="#F3DCC9"/>
    <rect x="34.2" y="7.4" width="1.2" height="35.2" fill="#F3DCC9"/>
    <g fill="#fff" opacity=".95">
      <circle cx="12" cy="13" r=".9"/><circle cx="18" cy="20" r=".7"/><circle cx="26" cy="12" r=".8"/>
      <circle cx="31" cy="22" r=".7"/><circle cx="42" cy="14" r=".8"/><circle cx="9" cy="28" r=".7"/>
      <circle cx="44" cy="30" r=".9"/><circle cx="24" cy="29" r=".7"/>
    </g>
    <rect x="2" y="43.4" width="50" height="2.6" rx=".9" fill="#F7E7DA"/>
    <rect x="2" y="3.4" width="50" height="2.2" rx=".7" fill="#F7E7DA"/>
  </g>`);

  /* 오른쪽 벽: 화이트보드 */
  early.push(`<g transform="${planeY(0)}">
    <rect x="30" y="0.6" width="1.4" height="15" fill="#D9CFE2"/>
    <rect x="57.6" y="0.6" width="1.4" height="15" fill="#D9CFE2"/>
    <rect x="29" y="15" width="31" height="18" rx="1.6" fill="#FFFEFB" stroke="#DCD4E6" stroke-width="0.9"/>
    <rect x="29" y="30.6" width="31" height="2.4" fill="#F1EAF8"/>
    <rect x="31.4" y="18.6" width="6" height="4.6" rx="0.7" fill="#FFD9A8"/>
    <rect x="38.6" y="17.8" width="5.2" height="4.4" rx="0.7" fill="#BFE6D6"/>
    <rect x="45.4" y="19" width="5.2" height="4.4" rx="0.7" fill="#D9CDF6"/>
    <rect x="31.4" y="25.6" width="5.2" height="4.4" rx="0.7" fill="#FFC9C9"/>
    <rect x="51.6" y="18.4" width="6.8" height="9.6" rx="0.8" fill="#F6F1FB" stroke="#DCD4E6" stroke-width="0.5"/>
    <path d="M 52.4 25.6 L 54.4 22 L 56 24.2 L 58 21" fill="none" stroke="#A78BEA" stroke-width="0.7" stroke-linejoin="round"/>
    <circle cx="38.4" cy="27.4" r="2.6" fill="none" stroke="#F5A05C" stroke-width="0.8"/>
    <path d="M 34.4 34 C 40.4 30.4 44.4 35.6 50 30.6" fill="none" stroke="#8FDCC0" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M 41 28.2 L 44.4 28.2" stroke="#DCD4E6" stroke-width="0.6"/>
    <path d="M 50.2 22.8 L 51.8 22.8" stroke="#DCD4E6" stroke-width="0.6"/>
  </g>`);

  /* 오른쪽 벽: 액자 */
  early.push(`<g transform="${planeY(0)}">
    <rect x="20" y="26" width="6.4" height="8" rx="0.8" fill="#FBEFE4" stroke="#E7CDBA" stroke-width="0.8"/>
    <circle cx="23.2" cy="29.4" r="1.6" fill="#F5C6A8"/>
    <path d="M 20.6 33.4 L 26 33.4" stroke="#E7CDBA" stroke-width="0.6"/>
  </g>`);

  /* 벽 가랜드 + 요정 조명 */
  early.push(garland('R', 2, 98, 37, 9, 0));
  early.push(garland('L', 54, 98, 35, 8, 2));

  /* 오른쪽 벽 리스 */
  const wp = wallPoint('R', 74, 31);
  early.push(wreath(wp[0], wp[1], 27));

  /* 조명 */
  early.push(lamp(30, 44, 44));
  early.push(lamp(64, 32, 44));

  /* 유리방 바닥 매트 */
  early.push(poly([[2, 4, 0.2], [30, 4, 0.2], [30, 53, 0.2], [2, 53, 0.2]], '#EAF6EF', 'opacity=".9"'));
  early.push(poly([[2, 4, 0.3], [30, 4, 0.3], [30, 53, 0.3], [2, 53, 0.3]], 'none',
    'stroke="#CDEBDD" stroke-width="1.2" stroke-dasharray="4 4"'));

  /* 뮤즈 스튜디오 러그 (크리스마스 레드) */
  early.push(poly([[33, 22, 0.2], [63, 22, 0.2], [63, 44, 0.2], [33, 44, 0.2]], '#E29280'));
  early.push(poly([[34.6, 23.6, 0.3], [61.4, 23.6, 0.3], [61.4, 42.4, 0.3], [34.6, 42.4, 0.3]], 'none',
    'stroke="#FBE9DE" stroke-width="1.4" stroke-dasharray="5 4"'));

  /* 트리 러그 */
  const trp = P(88, 10, 0);
  early.push(`<ellipse cx="${f1(trp[0])}" cy="${f1(trp[1] + 6)}" rx="82" ry="34" fill="#EAF3E6" opacity=".9"/>`);
  early.push(`<ellipse cx="${f1(trp[0])}" cy="${f1(trp[1] + 6)}" rx="82" ry="34" fill="none" stroke="#CBE3CE" stroke-width="1.4" stroke-dasharray="6 5"/>`);

  /* 크리스마스 트리 */
  early.push(christmasTree(88, 10, 232));

  /* 선물 상자들 (트리 옆 / 바닥) */
  early.push(giftBox(79, 16, 0, 17, BERRY, '#FFF3E4'));
  early.push(giftBox(93, 15, 0, 14, PINE, '#F2C14E'));
  early.push(giftBox(85, 21, 0, 12, GOLD, '#FFF3E4'));
  early.push(giftBox(6, 95, 0, 15, PINE, '#FFF3E4'));
  early.push(giftBox(11, 97, 0, 12, BERRY, '#F2C14E'));

  /* 앞쪽 선물 더미 + 작은 트리 (빈 바닥 채우기) */
  const fpr = P(70, 93, 0);
  early.push(`<ellipse cx="${f1(fpr[0])}" cy="${f1(fpr[1] + 8)}" rx="92" ry="38" fill="#EAF3E6" opacity=".85"/>`);
  early.push(`<ellipse cx="${f1(fpr[0])}" cy="${f1(fpr[1] + 8)}" rx="92" ry="38" fill="none" stroke="#CBE3CE" stroke-width="1.3" stroke-dasharray="6 5"/>`);
  early.push(giftBox(64, 92, 0, 21, BERRY, '#FFF3E4'));
  early.push(giftBox(71, 95, 0, 16, PINE, '#F2C14E'));
  early.push(giftBox(61, 96, 0, 13, GOLD, '#E2574C'));
  early.push(giftBox(75, 90, 0, 12, '#FFF3E4', '#E2574C'));
  early.push(christmasTree(80, 96, 96));
  early.push(plant(52, 98, 1.1, true));

  /* ── 가구 + 캐릭터 (깊이 정렬) ── */
  early.push(glassRoom());
  // 유리방 가구
  items.push({ d: 5 + 21 + 33 + 13, s: desk(5, 33, 21, 13) });
  items.push({ d: 1 + 6 + 4 + 6, s: box(1, 4, 6, 6, 13, 0, { t: '#FBE7D8', l: '#EFCDB6', r: '#E3BCA3' }) });
  items.push({ d: 2.5 + 45 + 4 + 45, s: plant(2.5, 45, 1.05) });

  // 각자 책상 (책상 위 노트북 · 컵 · 서류 · 선물 + 책상에 얹은 앞발)
  EMPLOYEES.forEach((e, i) => {
    const d = e.desk;
    const cxw = d.x + d.w / 2;
    const look = e.look;
    let s = desk(d.x, d.y, d.w, d.d);
    s += laptop(cxw - 6.2, d.y + 2.6, 12.4, DESK_H, look.accent);
    s += mug(d.x + d.w - 3.0, d.y + d.d - 3.0, DESK_H, i % 2 ? look.chair : look.accent);
    s += papers(d.x + 2.4, d.y + d.d - 3.4, DESK_H);
    if (i % 2 === 0) s += giftBox(d.x + 5.4, d.y + d.d - 1.6, DESK_H, 9, i % 4 === 0 ? BERRY : PINE, '#FFF3E4');
    if (i % 3 === 1) s += miniTree(d.x + d.w - 4.2, d.y + 2.8, DESK_H, 40);
    s += pawsOnDesk(e);
    items.push({ d: d.x + d.w + d.y + d.d, s });
  });

  // 뮤즈 발치 서류 트롤리 + 화분
  items.push({ d: 58 + 12 + 14 + 10, s: box(58, 12, 5, 6, 10, 0, { t: '#FFF3E7', l: '#F0D6C2', r: '#E4C5AE' }) });
  items.push({ d: 55 + 6 + 7 + 7, s: plant(55, 6, 1.35, true) });
  items.push({ d: 5 + 88 + 8 + 8, s: plant(5, 88, 1.2) });
  items.push({ d: 92 + 90 + 6 + 7, s: plant(92, 90, 1.05, true) });

  EMPLOYEES.forEach((e, i) => {
    items.push({ d: e.seat.x + e.seat.y + 0.6, s: characterSVG(e, i) });
  });

  items.sort((a, b) => a.d - b.d);

  return { early: early.join(''), items: items.map((i) => i.s).join(''), glass: '' };
}

/* ────────────────────────────────────────────────
   7. 상태
   ──────────────────────────────────────────────── */
const state = {
  mode: 'demo',
  filter: 'all',
  selected: 'muse',
  live: false,
  lastSync: Date.now(),
  people: EMPLOYEES.map((e) => ({ ...e, look: { ...e.look } })),
};

const $ = (sel) => document.querySelector(sel);
const svg = $('#office');
const bubblesEl = $('#bubbles');
const panelEl = $('#panel');
const chipsEl = $('#chips');
const liveChip = $('#liveChip');
const liveLabel = $('#liveLabel');
const liveSub = $('#liveSub');
const syncText = $('#syncText');
const fbModal = $('#fbModal');

/* ── 렌더: SVG ── */
function renderScene() {
  const { early, items, glass } = buildScene();
  const defs = `<defs>
    <filter id="blurBig" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="16"/></filter>
    <linearGradient id="floorGrad" x1="0.12" y1="0" x2="0.86" y2="1">
      <stop offset="0" stop-color="#F3D9B8"/><stop offset="0.5" stop-color="#E5BE93"/><stop offset="1" stop-color="#D2A171"/>
    </linearGradient>
    <linearGradient id="wallL" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBEADB"/><stop offset="1" stop-color="#EFC7AC"/>
    </linearGradient>
    <linearGradient id="wallR" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF7ED"/><stop offset="1" stop-color="#F5D7C1"/>
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#BFDDEC" stop-opacity="0.42"/>
      <stop offset="0.5" stop-color="#A9CFE2" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#D6EAF3" stop-opacity="0.36"/>
    </linearGradient>
    <linearGradient id="winGrad" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#DCEEFB"/><stop offset="0.6" stop-color="#EAF5FD"/><stop offset="1" stop-color="#F6FAFD"/>
    </linearGradient>
    <linearGradient id="lidGrad" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#DDE4EF"/><stop offset="0.55" stop-color="#C9D2E1"/><stop offset="1" stop-color="#B5BECE"/>
    </linearGradient>
    <linearGradient id="treeGrad" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#4CA87C"/><stop offset="0.6" stop-color="${PINE}"/><stop offset="1" stop-color="${PINE_2}"/>
    </linearGradient>
    <linearGradient id="starGrad" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#FFE9A6"/><stop offset="1" stop-color="#F0B93F"/>
    </linearGradient>
    <radialGradient id="starGlow">
      <stop offset="0" stop-color="#FFE9A6" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="treeGlow">
      <stop offset="0" stop-color="#FFD98A" stop-opacity=".32"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bulbGlow">
      <stop offset="0" stop-color="#FFF0BF" stop-opacity=".85"/><stop offset="1" stop-color="#FFF0BF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="screenGlow">
      <stop offset="0" stop-color="#BFE6FF" stop-opacity=".9"/><stop offset="1" stop-color="#BFE6FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lampGlow">
      <stop offset="0" stop-color="#FFE2B8" stop-opacity=".62"/><stop offset="1" stop-color="#FFE2B8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="headShade" x1="0" y1="0.1" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#D9B98F" stop-opacity=".45"/>
    </linearGradient>
  </defs>`;

  svg.innerHTML = `${defs}
    <g class="layer-early">${early}</g>
    <g class="layer-items">${items}</g>
    <g class="layer-glass" style="pointer-events:none">${glass}</g>`;
}

/* ── 말풍선 ── */
function renderBubbles() {
  bubblesEl.innerHTML = state.people
    .map((e) => {
      const { x, y, s = 1 } = e.seat;
      const [bx, by] = P(x, y, 0);
      const left = (bx / VB.w) * 100;
      const top = ((by - 180 * s) / VB.h) * 100;
      return `<div class="bubble" data-id="${e.id}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%">${e.lines[0]}</div>`;
    })
    .join('');
}

let bubbleIdx = {};
function shuffleBubbles(forceId) {
  const candidates = state.people.filter(
    (p) => state.filter === 'all' || p.status === state.filter
  );
  const working = candidates.filter((p) => p.status === 'working');
  const pool = working.length ? working : candidates;
  const picks = new Set();
  if (forceId) picks.add(forceId);
  if (!pool.length) return;
  while (picks.size < Math.min(2, pool.length)) {
    let best = null;
    let bestScore = -1;
    pool.forEach((cand) => {
      if (picks.has(cand.id)) return;
      let score = 999;
      [...picks].forEach((pid) => {
        const other = state.people.find((p) => p.id === pid);
        if (!other) return;
        score = Math.min(score, Math.abs(other.seat.x - cand.seat.x) + Math.abs(other.seat.y - cand.seat.y));
      });
      score += Math.random() * 6;
      if (score > bestScore) { bestScore = score; best = cand; }
    });
    if (!best) break;
    picks.add(best.id);
  }
  bubblesEl.querySelectorAll('.bubble').forEach((el) => {
    const id = el.dataset.id;
    const person = state.people.find((p) => p.id === id);
    const on = picks.has(id) && person && (state.filter === 'all' || person.status === state.filter);
    if (on) {
      bubbleIdx[id] = bubbleIdx[id] == null ? 0 : bubbleIdx[id];
      el.innerHTML = person.lines[bubbleIdx[id] % person.lines.length];
      el.classList.add('is-on');
    } else {
      el.classList.remove('is-on');
    }
  });
}

function bumpBubble(id) {
  const el = bubblesEl.querySelector(`.bubble[data-id="${id}"]`);
  const person = state.people.find((p) => p.id === id);
  if (!el || !person) return;
  el.classList.remove('is-on');
  setTimeout(() => {
    bubbleIdx[id] = (bubbleIdx[id] || 0) + 1;
    el.innerHTML = person.lines[bubbleIdx[id] % person.lines.length];
    el.classList.add('is-on');
  }, 200);
}

/* ── 패널 아바타 (치와와 얼굴) ── */
function faceAvatar(p) {
  const L = { ...p.look, tongue: p.look.tongue, glasses: p.look.glasses };
  return `<svg viewBox="-46 -70 92 104" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    ${headSVG(L, 0)}
    ${hatSVG(L)}
  </svg>`;
}

/* ── 패널 ── */
function renderPanel() {
  const p = state.people.find((x) => x.id === state.selected) || state.people[0];
  const c1 = mix(p.color, '#ffffff', 0.5);
  const statusCls = p.status === 'working' ? 'is-working' : 'is-idle';
  const live = state.mode === 'live';
  const note = live
    ? 'Firebase 실시간 수신 중 · office_status 기준으로 표시합니다.'
    : state.mode === 'empty'
      ? 'Firebase 연결됨 · office_status 가 비어 있어 데모 상태를 표시합니다.'
      : state.mode === 'error'
        ? 'Firebase 연결 실패 · 데모 상태를 표시합니다. (⚙️ 설정 모달 확인)'
        : state.mode === 'connecting'
          ? 'Firebase 연결 중 · 잠시만 기다려 주세요.'
          : '데모 모드 · 아래 버튼은 화면에서만 반응합니다.';

  panelEl.innerHTML = `
    <div class="p-head">
      <div class="avatar" style="--c1:${c1};--c2:${p.color}" aria-hidden="true">${faceAvatar(p)}</div>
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
  } else if (act === 'next') {
    p.status = 'working';
    p.since = '방금 시작';
    p.progress = 4;
    p.speech = p.replies.next;
    p.lines.unshift(p.replies.next);
  } else {
    p.speech = p.replies.ask;
    p.lines.unshift(p.replies.ask);
  }
  state.lastSync = Date.now();
  paint();
  bumpBubble(id);
}

/* ── 칩 · 필터 · 배지 ── */
function renderChips() {
  chipsEl.innerHTML = state.people
    .map(
      (e) => `<button class="chip${e.id === state.selected ? ' is-active' : ''}" type="button" data-id="${e.id}">
        <span class="chip-dot" style="--c:${e.color}"></span>${e.name}
        <span class="chip-st">${STATUS_LABEL[e.status]}</span>
      </button>`
    )
    .join('');
}

function paint() {
  // SVG 캐릭터 상태 · 선택 · 필터
  svg.querySelectorAll('.employee').forEach((g) => {
    const p = state.people.find((x) => x.id === g.dataset.id);
    if (!p) return;
    g.dataset.status = p.status;
    g.classList.toggle('is-selected', p.id === state.selected);
    g.classList.toggle('is-dim', state.filter !== 'all' && p.status !== state.filter);
  });

  // 카운트
  const working = state.people.filter((p) => p.status === 'working').length;
  const idle = state.people.length - working;
  $('#cntAll').textContent = state.people.length;
  $('#cntWorking').textContent = working;
  $('#cntIdle').textContent = idle;

  renderChips();
  renderPanel();
  shuffleBubbles(state.selected);
}

function selectPerson(id, scroll = false) {
  state.selected = id;
  const p = state.people.find((x) => x.id === id);
  if (p) p.since = p.since || '';
  paint();
  bumpBubble(id);
  if (scroll && window.matchMedia('(max-width: 900px)').matches) {
    panelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ── 이벤트 ── */
svg.addEventListener('click', (ev) => {
  const g = ev.target.closest('.employee');
  if (g) selectPerson(g.dataset.id, true);
});
svg.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Enter' && ev.key !== ' ') return;
  const g = ev.target.closest('.employee');
  if (g) {
    ev.preventDefault();
    selectPerson(g.dataset.id, true);
  }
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

/* ── Firebase 모달 ── */
function openModal() {
  fbModal.hidden = false;
  document.body.style.overflow = 'hidden';
  const box = $('#fbStateBox');
  if (box) {
    const live = state.mode === 'live';
    const connected = live || state.mode === 'empty';
    box.dataset.mode = connected ? 'live' : 'demo';
    const title = live
      ? '현재: Firebase 실시간 수신 중 (LIVE)'
      : state.mode === 'empty'
        ? '현재: Firebase 연결됨 (대기 중 · 데모 표시)'
        : state.mode === 'error'
          ? '현재: Firebase 연결 실패 (데모 표시 중)'
          : state.mode === 'connecting'
            ? '현재: Firebase 연결 중 (데모 표시 중)'
            : '현재: 데모 모드';
    const sub = live
      ? 'office_status 컬렉션을 실시간으로 구독 중입니다'
      : state.mode === 'empty'
        ? 'office_status 가 비어 있어 7명 기본 상태로 표시합니다'
        : state.mode === 'error'
          ? 'Firestore 규칙·네트워크를 확인해 주세요 (지금은 데모로 표시)'
          : 'firebaseConfig 값이 비어 있습니다';
    box.innerHTML = `<span class="state-dot"></span><div><b>${title}</b><small>${sub}</small></div>`;
  }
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

/* ── 라이브 모드 표시 ── */
const MODE_TEXT = {
  demo: { label: 'DEMO', sub: '데모 모드', tone: 'demo' },
  connecting: { label: 'DEMO', sub: '연결 중…', tone: 'demo' },
  empty: { label: 'LIVE', sub: '대기 중 · 데모 표시', tone: 'live' },
  live: { label: 'LIVE', sub: '실시간 수신 중', tone: 'live' },
  error: { label: 'OFFLINE', sub: '데모 표시 중', tone: 'error' },
};

function setMode(mode) {
  state.mode = mode;
  const t = MODE_TEXT[mode] || MODE_TEXT.demo;
  liveChip.dataset.mode = t.tone;
  liveLabel.textContent = t.label;
  if (liveSub) liveSub.textContent = t.sub;
  liveChip.title = `Firebase: ${t.label} · ${t.sub} (눌러서 연결 방법 보기)`;
  if (!fbModal.hidden) openModal();
}

/* ── Firestore 실시간 반영 ── */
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

/* ── 시간 표기 ── */
function tickSync() {
  const s = Math.max(0, Math.round((Date.now() - state.lastSync) / 1000));
  syncText.textContent = s < 5 ? '방금 업데이트' : `${s}초 전 업데이트`;
  if (state.mode === 'live' || state.mode === 'empty') syncText.textContent = s < 5 ? '실시간 연결됨' : `${s}초 전 업데이트`;
}

/* ── 눈 내리는 효과 ── */
function initSnow() {
  const el = document.getElementById('snow');
  if (!el) return;
  let seed = 11;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  let html = '';
  for (let i = 0; i < 34; i++) {
    const left = (rnd() * 100).toFixed(2);
    const size = (2.4 + rnd() * 4.6).toFixed(1);
    const dur = (11 + rnd() * 13).toFixed(1);
    const delay = (-rnd() * dur).toFixed(1);
    const drift = (rnd() * 56 - 28).toFixed(0);
    const op = (0.4 + rnd() * 0.5).toFixed(2);
    html += `<i style="left:${left}%;width:${size}px;height:${size}px;opacity:${op};animation-duration:${dur}s;animation-delay:${delay}s;--drift:${drift}px"></i>`;
  }
  el.innerHTML = html;
}

/* ────────────────────────────────────────────────
   8. 부팅
   ──────────────────────────────────────────────── */
renderScene();
renderBubbles();
initSnow();
setMode(isFirebaseConfigured() ? 'connecting' : 'demo');
paint();
tickSync();

setInterval(tickSync, 5000);
setInterval(() => shuffleBubbles(state.selected), 7000);

/* 데모 모드에서만 도는 살아있는 움직임 */
setInterval(() => {
  if (state.mode === 'live') return;
  const pool = state.people.filter((p) => p.id !== 'muse');
  const p = pool[Math.floor(Math.random() * pool.length)];
  if (!p) return;
  const flip = Math.random() < 0.45;
  p.status = flip ? (p.status === 'working' ? 'idle' : 'working') : p.status;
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
