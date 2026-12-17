/* ══════════════════════════════════════════════════════════════
   AI 직원 사무실 · app.js
   - 아이소메트릭 오피스를 SVG로 그리고, 데모 데이터로 살아 움직입니다.
   - firebase-config.js 에 설정값이 들어오면 Firestore(office_status)를
     실시간으로 구독해 실제 작업 상태를 표시합니다.
   ══════════════════════════════════════════════════════════════ */

import { isFirebaseConfigured, connectOfficeStatus } from './firebase-config.js';

/* ────────────────────────────────────────────────
   1. 직원 데이터
   ──────────────────────────────────────────────── */
const EMPLOYEES = [
  {
    id: 'muse', name: '뮤즈', tag: '총괄', color: '#A78BEA',
    role: '총괄 매니저', room: '중앙 화이트보드 앞',
    seat: { x: 46, y: 27, s: 1.24 },
    status: 'working',
    task: '오늘의 업무 배분 · 피클 1~5 진행률 점검',
    progress: 68, since: '12분째',
    lines: [
      '오너 지시 접수! 오늘 1순위는 <b>히로시마 일정</b>이야 ✈️',
      '피클 3, 쇼츠 자막 먼저 올려줄래?',
      '3시에 화이트보드 앞으로 다 같이 모여!',
      '진행률 68% — 오늘 안에 다 끝낼 수 있어!',
    ],
    recent: [
      ['09:10', '오너 지시 4건을 담당별로 나눔'],
      ['09:42', '피클 1 여행 체크리스트 1차 검토'],
      ['10:05', '피클 3에 쇼츠 마감 시간 전달'],
    ],
    replies: {
      ask: '지금 5명 중 5명이 일하는 중! 피클 2는 76%, 클로드는 81%야.',
      next: '좋아, 다음 일은 <b>히로시마 연초 영업 확인</b>으로 잡을게.',
      rest: '나는 총괄이라 잠깐 쉬어도 계속 보고 있어야 해 😌',
    },
  },
  {
    id: 'claude', name: '클로드', tag: '기획', color: '#F5A05C',
    role: '기획·분석·문서', room: '왼쪽 유리방 · 1인실',
    seat: { x: 14, y: 27, s: 1.0 },
    desk: { x: 4, y: 31, w: 20, d: 13 },
    status: 'working',
    task: '히로시마 3박 4일 일정표 초안 다듬기',
    progress: 81, since: '34분째',
    lines: [
      '일정표 초안, 3일차까지 정리했어요 📝',
      '이 동선이면 하루에 4곳은 무리예요.',
      '표로 정리해서 뮤즈에게 넘길게요!',
    ],
    recent: [
      ['08:55', '히로시마 일정 동선 3안 비교'],
      ['09:30', '연말정산 서류 체크리스트 초안'],
      ['10:12', '여행 예산표(항공+숙소) 작성'],
    ],
    replies: {
      ask: '일정표 81% 완성됐어요. 4일차 쇼핑 동선만 남았습니다.',
      next: '네, 다음은 <b>연말정산 서류 요약본</b>으로 넘어갈게요.',
      rest: '잠깐 커피 한 모금 하고 올게요 ☕',
    },
  },
  {
    id: 'pickle1', name: '피클 1', tag: '여행', color: '#5FCFA0',
    role: '여행·일정', room: '여행 책상 · 창가 쪽',
    seat: { x: 37, y: 52, s: 1.0 },
    desk: { x: 25, y: 56, w: 22, d: 13 },
    status: 'working',
    task: '대한항공 마일리지 잔액 · 보너스 좌석 조회',
    progress: 54, since: '21분째',
    lines: [
      '파리 인 / 런던 아웃 좌석 다시 보는 중 ✈️',
      '히로시마 숙소 체크인 시간 확인 완료!',
      '1월 2일 출발편, 좌석 3자리 남았어요.',
    ],
    recent: [
      ['09:20', '스카이패스 잔액 12,430마일 확인'],
      ['09:48', '보너스 좌석 6개 구간 조회'],
      ['10:30', '히로시마 1/2~1/5 숙소 위치 확인'],
    ],
    replies: {
      ask: '마일리지 12,430마일, 이번 달 만료는 없어요!',
      next: '다음은 <b>히로시마 첫날 동선</b> 정리할게요.',
      rest: '잠깐 눈 좀 붙이고 올게요 😴',
    },
  },
  {
    id: 'pickle2', name: '피클 2', tag: '혜택', color: '#5FCFA0',
    role: '체험단·혜택', room: '혜택 책상',
    seat: { x: 66, y: 31, s: 1.0 },
    desk: { x: 54, y: 35, w: 22, d: 13 },
    status: 'working',
    task: '무료 체험단 3건 응모 · 이번 달 쿠폰 정리',
    progress: 76, since: '18분째',
    lines: [
      '체험단 3건 신청 끝냈어요 🎁',
      '이번 달 안 쓰면 사라지는 쿠폰 6장!',
      '연말정산 서류 목록 뽑아 뒀어요.',
    ],
    recent: [
      ['09:05', '무료 체험단 2건 응모 완료'],
      ['09:35', 'SKT 멤버십 쿠폰 4장 확인'],
      ['10:20', '연말정산 제출 서류 7종 목록화'],
    ],
    replies: {
      ask: '응모 3건 모두 접수 완료! 발표는 다음 주 화요일이에요.',
      next: '네, <b>연말정산 미리보기</b>로 넘어갈게요.',
      rest: '5분만 쉬었다 올게요 🌿',
    },
  },
  {
    id: 'pickle3', name: '피클 3', tag: 'SNS', color: '#5FCFA0',
    role: '콘텐츠·SNS', room: '편집 책상',
    seat: { x: 20, y: 72, s: 1.0 },
    desk: { x: 9, y: 76, w: 22, d: 13 },
    status: 'working',
    task: '대마도 쇼츠 자막 · 인스타 저장목록 정리',
    progress: 43, since: '7분째',
    lines: [
      '쇼츠 자막 1차 올렸어요 🎬',
      '업로드는 목요일 저녁이 제일 좋아요!',
      '인스타 저장목록 12곳 정리 끝!',
    ],
    recent: [
      ['09:15', '대마도 브이로그 45초 컷 편집'],
      ['09:50', '자막·@장소 태그 1차 입력'],
      ['10:40', '인스타 상점 12곳 정리'],
    ],
    replies: {
      ask: '자막 43% 완료! 오늘 저녁엔 올릴 수 있어요.',
      next: '다음은 <b>히로시마 쇼츠 대본</b>이요!',
      rest: '편집하다가 잠깐 눈 아파서 쉬는 중 👀',
    },
  },
  {
    id: 'pickle4', name: '피클 4', tag: '쇼핑', color: '#5FCFA0',
    role: '쇼핑·생활', room: '쇼핑 책상',
    seat: { x: 51, y: 66, s: 1.0 },
    desk: { x: 40, y: 70, w: 22, d: 13 },
    status: 'idle',
    task: '오너 확인 대기 · 최저가 비교 4건 정리 완료',
    progress: 88, since: '5분째',
    lines: [
      '같은 상품 3곳 비교했는데 여기가 제일 싸요 💸',
      '오늘 도착 예정 택배 2건 있어요.',
      '리뷰는 직접 써 보신 것만 정리할게요!',
    ],
    recent: [
      ['09:00', '생필품 최저가 4건 비교'],
      ['09:55', '배송 중 2건 · 도착 예정 1건'],
      ['10:25', '구매 확정 메일 3건 정리'],
    ],
    replies: {
      ask: '비교표는 다 만들었고, 결제만 오너 확인 기다리는 중이에요.',
      next: '좋아요, <b>장바구니 정리</b>부터 할게요.',
      rest: '쉬는 중이에요. 부르면 바로 일어날게요 😴',
    },
  },
  {
    id: 'pickle5', name: '피클 5', tag: '가족', color: '#5FCFA0',
    role: '가족·연락', room: '조용한 책상',
    seat: { x: 76, y: 60, s: 1.0 },
    desk: { x: 64, y: 64, w: 22, d: 13 },
    status: 'idle',
    task: '이번 주 안부 전화 시간 잡기 · 기념일 확인',
    progress: 35, since: '9분째',
    lines: [
      '엄마 생신 음력 8/7, 양력으로 바꿔 뒀어요 🎂',
      '주말에 안부 전화 드릴 시간 잡아 둘게요.',
      '시어머님 생신은 확인이 한 번 필요해요.',
    ],
    recent: [
      ['08:50', '부모님 생신 양력 환산 재확인'],
      ['09:40', '이번 주 안부 전화 2건 예약'],
      ['10:15', '시어머님 생신 양력·음력 확인 필요'],
    ],
    replies: {
      ask: '이번 주 토요일 오전에 전화드리는 걸로 잡아 뒀어요.',
      next: '네, <b>시어머님 생신 확인</b>부터 여쭐게요.',
      rest: '조용히 대기 중이에요. 필요하면 불러 주세요 🌙',
    },
  },
];

const STATUS_LABEL = { working: '일하는 중', idle: '대기 중' };

/* ────────────────────────────────────────────────
   2. 아이소메트릭 유틸
   ──────────────────────────────────────────────── */
const VB = { w: 1280, h: 900 };
const K = 6.6;
const OX = 640;
const OY = 96;
const CX = Math.cos(Math.PI / 6) * K;   // 5.7156
const SY = Math.sin(Math.PI / 6) * K;   // 3.3
const WALL_H = 54;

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
let glowSeed = 0;

function monitor(x, y, w, d, h, z0) {
  const z1 = z0 + h;
  let s = box(x, y, w, d, h, z0, { t: '#544B66', l: '#3B3549', r: '#2E2939' });
  s += poly(
    [[x + 1.2, y + d, z0 + 1.4], [x + w - 1.2, y + d, z0 + 1.4], [x + w - 1.2, y + d, z1 - 1.4], [x + 1.2, y + d, z1 - 1.4]],
    'url(#screenSurface)', 'class="screen"'
  );
  // 화면 안의 작은 그래프
  const gz = z0 + 3.2;
  s += poly([[x + 2.6, y + d, gz + 1], [x + 6, y + d, gz + 1], [x + 6, y + d, gz + 5], [x + 2.6, y + d, gz + 5]], 'rgba(255,255,255,.75)');
  s += poly([[x + 7, y + d, gz + 1], [x + 10, y + d, gz + 1], [x + 10, y + d, gz + 7.5], [x + 7, y + d, gz + 7.5]], 'rgba(255,255,255,.55)');
  s += poly([[x + 11, y + d, gz + 1], [x + 15, y + d, gz + 1], [x + 15, y + d, gz + 4], [x + 11, y + d, gz + 4]], 'rgba(255,255,255,.4)');

  const gp = P(x + w / 2, y + d, z0 + h * 0.5);
  glowSeed += 1;
  s += `<ellipse class="screen-glow" cx="${f1(gp[0])}" cy="${f1(gp[1])}" rx="${f1(w * 1.5)}" ry="${f1(h * 0.9)}"
        fill="url(#screenGlow)" opacity=".3" style="animation-delay:${(glowSeed * 0.7).toFixed(1)}s"/>`;
  return s;
}

function desk(x, y, w = 22, d = 13, opts = {}) {
  const H = 9.5;
  let s = '';
  s += `<ellipse cx="${f1(P(x + w / 2, y + d / 2, 0)[0])}" cy="${f1(P(x + w / 2, y + d / 2, 0)[1] + 2)}"
        rx="${f1(w * 0.62)}" ry="${f1(d * 0.42)}" fill="#8A6B57" opacity=".13"/>`;
  s += box(x, y, w, d, H, 0, { t: '#FBEBDA', l: '#EFD2BA', r: '#E3C2A7' });
  s += poly([[x, y, H], [x + w, y, H], [x + w, y + d, H], [x, y + d, H]], 'none',
    'stroke="#FFF8F1" stroke-width="1" opacity=".85"');
  s += monitor(x + w / 2 - 9, y + 2.4, 18, 3.2, 15, H);
  // 키보드
  s += box(x + w / 2 - 8, y + d - 7.6, 16, 4.4, 0.9, H, { t: '#F7E4D4', l: '#E9CFBB', r: '#DDBFA8' });
  // 머그컵
  s += box(x + w - 7, y + d - 4.6, 3.6, 3.4, 3.2, H, { t: '#FFD7C6', l: '#F5BEA6', r: '#E8A98F' });
  // 서류
  if (opts.papers !== false) {
    s += box(x + 2.2, y + d - 5.2, 6.4, 4.2, 0.8, H, { t: '#FFFFFF', l: '#F1E6DC', r: '#E7DACE' });
    s += box(x + 2.8, y + d - 5.6, 6.4, 4.2, 0.8, H + 0.8, { t: '#FFFDFB', l: '#F5EBE2', r: '#EADFD3' });
  }
  return s;
}

function plant(x, y, s = 1) {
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
  return `<g class="plant" transform="translate(${f1(bx)},${f1(by)})">
    <ellipse cx="0" cy="0" rx="${f1(pw * 0.95)}" ry="${f1(pw * 0.32)}" fill="#8A6B57" opacity=".13"/>
    <g class="leaf-sway">${leafSvg}</g>
    <path d="M ${f1(-pw / 2)} 0 L ${f1(pw / 2)} 0 L ${f1(pw * 0.36)} ${f1(-ph)} L ${f1(-pw * 0.36)} ${f1(-ph)} Z" fill="#EDBFA8"/>
    <path d="M ${f1(-pw / 2)} 0 L ${f1(pw / 2)} 0 L ${f1(pw * 0.44)} ${f1(-ph * 0.2)} L ${f1(-pw * 0.44)} ${f1(-ph * 0.2)} Z" fill="#E3AC92" opacity=".85"/>
    <ellipse cx="0" cy="${f1(-ph)}" rx="${f1(pw * 0.46)}" ry="${f1(pw * 0.15)}" fill="#D9977C"/>
  </g>`;
}

function lamp(x, y, z) {
  const [px, py] = P(x, y, 0);
  const [sx, sy] = P(x, y, z);
  return `<g>
    <circle class="lamp-glow" cx="${f1(sx)}" cy="${f1(sy + 10)}" r="118" fill="url(#lampGlow)" style="mix-blend-mode:screen"/>
    <path d="M ${f1(sx)} -30 L ${f1(sx)} ${f1(sy - 10)}" stroke="#D8C2B4" stroke-width="1.6"/>
    <path d="M ${f1(sx - 19)} ${f1(sy)} Q ${f1(sx)} ${f1(sy - 20)} ${f1(sx + 19)} ${f1(sy)} Z" fill="#FFF8F1" stroke="#F0DBCB" stroke-width="1"/>
    <ellipse cx="${f1(sx)}" cy="${f1(sy + 1)}" rx="19" ry="5" fill="#FFF1DA"/>
    <ellipse cx="${f1(sx)}" cy="${f1(sy + 2)}" rx="7" ry="3" fill="#FFE3B0"/>
  </g>`;
}

/* ────────────────────────────────────────────────
   4. 캐릭터
   ──────────────────────────────────────────────── */
function blobPath(w, h) {
  return `M ${f1(-w)} 0
    C ${f1(-w)} ${f1(-h * 0.55)} ${f1(-w * 0.84)} ${f1(-h)} 0 ${f1(-h)}
    C ${f1(w * 0.84)} ${f1(-h)} ${f1(w)} ${f1(-h * 0.55)} ${f1(w)} 0
    C ${f1(w * 0.52)} ${f1(h * 0.09)} ${f1(-w * 0.52)} ${f1(h * 0.09)} ${f1(-w)} 0 Z`;
}

function characterSVG(e, index) {
  const { x, y, s = 1 } = e.seat;
  const [bx, by] = P(x, y, 0);
  const w = 19 * s;
  const h = 41 * s;
  const eyeY = -h * 0.6;
  const nameLen = [...e.name].length;
  const tagW = 26 + nameLen * 11.6;
  const tagY = -h - 28;

  const eyes = `
    <ellipse cx="${f1(-w * 0.36)}" cy="${f1(eyeY)}" rx="${f1(3.6 * s)}" ry="${f1(4.7 * s)}" fill="#33283F"/>
    <ellipse cx="${f1(w * 0.36)}" cy="${f1(eyeY)}" rx="${f1(3.6 * s)}" ry="${f1(4.7 * s)}" fill="#33283F"/>
    <circle cx="${f1(-w * 0.36 + 1.1 * s)}" cy="${f1(eyeY - 1.4 * s)}" r="${f1(1.25 * s)}" fill="#fff" opacity=".95"/>
    <circle cx="${f1(w * 0.36 + 1.1 * s)}" cy="${f1(eyeY - 1.4 * s)}" r="${f1(1.25 * s)}" fill="#fff" opacity=".95"/>`;

  return `<g class="employee" data-id="${e.id}" data-status="${e.status}"
      transform="translate(${f1(bx)},${f1(by)})" tabindex="0" role="button"
      aria-label="${e.name} · ${e.role} · ${STATUS_LABEL[e.status] || ''}">
    <ellipse class="ring" cx="0" cy="3" rx="${f1(w * 1.5)}" ry="${f1(w * 0.52)}" fill="none"
      stroke="#8B5CF6" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="${f1(w * 1.2)}" ry="${f1(w * 0.34)}" fill="#8A6B57" opacity=".16"/>
    <g class="body">
      <g class="bob" style="animation-delay:${(index * 0.42).toFixed(2)}s;animation-duration:${(3.4 + index * 0.17).toFixed(2)}s">
        <ellipse class="arm" cx="${f1(-w * 1.02)}" cy="${f1(-h * 0.42)}" rx="${f1(w * 0.24)}" ry="${f1(w * 0.42)}"
          fill="${mix(e.color, '#4a2a5a', 0.1)}" transform="rotate(16 ${f1(-w * 1.02)} ${f1(-h * 0.42)})"/>
        <ellipse class="arm" cx="${f1(w * 1.02)}" cy="${f1(-h * 0.42)}" rx="${f1(w * 0.24)}" ry="${f1(w * 0.42)}"
          fill="${mix(e.color, '#4a2a5a', 0.1)}" transform="rotate(-16 ${f1(w * 1.02)} ${f1(-h * 0.42)})"/>
        <path class="blob" d="${blobPath(w, h)}" fill="url(#g-${e.id})"/>
        <ellipse cx="${f1(-w * 0.33)}" cy="${f1(-h * 0.74)}" rx="${f1(w * 0.3)}" ry="${f1(h * 0.14)}"
          fill="#fff" opacity=".42" transform="rotate(-22 ${f1(-w * 0.33)} ${f1(-h * 0.74)})"/>
        <ellipse cx="0" cy="${f1(-h * 0.06)}" rx="${f1(w * 0.8)}" ry="${f1(h * 0.06)}" fill="#3A2250" opacity=".1"/>
        <g class="eyes" style="animation-delay:${(index * 0.9 + 1.2).toFixed(1)}s">${eyes}</g>
        <path d="M ${f1(-4.4 * s)} ${f1(-h * 0.4)} Q 0 ${f1(-h * 0.4 + 5.2 * s)} ${f1(4.4 * s)} ${f1(-h * 0.4)}"
          fill="none" stroke="#33283F" stroke-width="${f1(1.9 * s)}" stroke-linecap="round" opacity=".78"/>
        <ellipse cx="${f1(-w * 0.62)}" cy="${f1(-h * 0.42)}" rx="${f1(4.2 * s)}" ry="${f1(2.6 * s)}" fill="#FF9AA6" opacity=".34"/>
        <ellipse cx="${f1(w * 0.62)}" cy="${f1(-h * 0.42)}" rx="${f1(4.2 * s)}" ry="${f1(2.6 * s)}" fill="#FF9AA6" opacity=".34"/>
      </g>
    </g>
    <g class="tag">
      <g class="tag-shell">
        <rect x="${f1(-tagW / 2)}" y="${f1(tagY)}" width="${f1(tagW)}" height="21" rx="10.5"
          fill="#FFFFFF" stroke="rgba(90,70,120,.13)" stroke-width="1"/>
        <circle class="tag-dot" cx="${f1(-tagW / 2 + 10)}" cy="${f1(tagY + 10.5)}" r="3.2" fill="${e.color}"/>
        <text x="${f1(-tagW / 2 + 17)}" y="${f1(tagY + 14.6)}" font-size="11.5" font-weight="700"
          fill="#3A3150" letter-spacing="-0.03em">${e.name}</text>
      </g>
    </g>
    <rect class="employee-hit" x="${f1(-w * 1.7)}" y="${f1(-h - 50)}" width="${f1(w * 3.4)}" height="${f1(h + 58)}" rx="14"/>
  </g>`;
}

/* ────────────────────────────────────────────────
   5. 사무실 신(scene) 조립
   ──────────────────────────────────────────────── */
function buildScene() {
  const early = [];
  const items = [];

  /* 바닥 그림자 · 슬래브 */
  early.push(`<ellipse cx="640" cy="580" rx="620" ry="250" fill="#C79E82" opacity=".26" filter="url(#blurBig)"/>`);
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
  early.push(`<path d="${planks}" stroke="#CE9C6F" stroke-opacity=".2" stroke-width="1" fill="none"/>`);

  /* 벽 */
  early.push(poly([[0, 0, 0], [0, 100, 0], [0, 100, WALL_H], [0, 0, WALL_H]], 'url(#wallL)'));
  early.push(poly([[0, 0, 0], [100, 0, 0], [100, 0, WALL_H], [0, 0, WALL_H]], 'url(#wallR)'));
  /* 벽 상단 트림 */
  early.push(poly([[0, 0, WALL_H], [0, 100, WALL_H], [0, 100, WALL_H - 1.8], [0, 0, WALL_H - 1.8]], '#FFF9F3'));
  early.push(poly([[0, 0, WALL_H], [100, 0, WALL_H], [100, 0, WALL_H - 1.8], [0, 0, WALL_H - 1.8]], '#FFFBF6'));
  /* 걸레받이 */
  early.push(poly([[0, 0, 0], [0, 100, 0], [0, 100, 2.4], [0, 0, 2.4]], '#E9C6B1'));
  early.push(poly([[0, 0, 0], [100, 0, 0], [100, 0, 2.4], [0, 0, 2.4]], '#EFD2BE'));

  /* 모서리 기둥 */
  early.push(box(0, 0, 5, 5, WALL_H + 2, 0, { t: '#F8DED0', l: '#EFC6B2', r: '#E4B6A0' }));

  /* 왼쪽 벽 창 */
  early.push(`<g transform="${planeX(0)}" opacity=".95">
    <rect x="5" y="8" width="46" height="36" rx="1.4" fill="url(#winGrad)" stroke="#F5DECF" stroke-width="1.4"/>
    <rect x="5" y="25.4" width="46" height="1.1" fill="#F5DECF"/>
    <rect x="20.2" y="8" width="1.1" height="36" fill="#F5DECF"/>
    <rect x="35.4" y="8" width="1.1" height="36" fill="#F5DECF"/>
    <rect x="5" y="8" width="46" height="3" fill="#FFFFFF" opacity=".5"/>
  </g>`);

  /* 오른쪽 벽: 화이트보드 */
  early.push(`<g transform="${planeY(0)}">
    <rect x="58" y="0.6" width="1.4" height="15" fill="#D9CFE2"/>
    <rect x="88.6" y="0.6" width="1.4" height="15" fill="#D9CFE2"/>
    <rect x="57" y="14" width="34" height="26" rx="1.6" fill="#FFFEFB" stroke="#DCD4E6" stroke-width="0.9"/>
    <rect x="57" y="37.6" width="34" height="2.4" fill="#F1EAF8"/>
    <rect x="59.5" y="18" width="6.2" height="5" rx="0.7" fill="#FFD9A8"/>
    <rect x="67" y="17" width="5.4" height="4.6" rx="0.7" fill="#BFE6D6"/>
    <rect x="74" y="18.4" width="5.4" height="4.6" rx="0.7" fill="#D9CDF6"/>
    <rect x="59.5" y="26" width="5.4" height="4.6" rx="0.7" fill="#FFC9C9"/>
    <rect x="80.5" y="17.6" width="8" height="10" rx="0.8" fill="#F6F1FB" stroke="#DCD4E6" stroke-width="0.5"/>
    <path d="M 81.4 25 L 83.6 21.4 L 85.4 23.6 L 87.4 20.4" fill="none" stroke="#A78BEA" stroke-width="0.7" stroke-linejoin="round"/>
    <circle cx="66" cy="27" r="2.6" fill="none" stroke="#F5A05C" stroke-width="0.8"/>
    <path d="M 62 34.4 C 68 30.8 72 36 78 31" fill="none" stroke="#8FDCC0" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M 69 27.4 L 72.6 27.4" stroke="#DCD4E6" stroke-width="0.6"/>
    <path d="M 78.6 22.4 L 80.2 22.4" stroke="#DCD4E6" stroke-width="0.6"/>
  </g>`);

  /* 오른쪽 벽: 책장 */
  early.push(`<g transform="${planeY(0)}">
    <rect x="12" y="27.4" width="24" height="1.5" rx="0.4" fill="#E8D5C4"/>
    <rect x="12" y="27.6" width="24" height="1.1" fill="#D9BFA9" opacity=".5"/>
    ${[[13.2, 8.6, '#F0B49C'], [15.6, 9.6, '#B9D9F0'], [18, 7.6, '#C9B6E9'], [20.2, 9.2, '#F3D08F'], [22.6, 8.2, '#A9D7C1'], [24.8, 9.4, '#E8A9B6']]
      .map(([bx2, bh, c]) => `<rect x="${bx2}" y="${27.4 - bh}" width="2" height="${bh}" rx="0.3" fill="${c}"/>`).join('')}
    <rect x="28" y="23.4" width="6.6" height="4" rx="0.6" fill="#F6EFE7" stroke="#E0D0C2" stroke-width="0.5"/>
  </g>`);

  /* 오른쪽 벽: 액자 */
  early.push(`<g transform="${planeY(0)}">
    <rect x="92" y="30" width="6.4" height="8" rx="0.8" fill="#FBEFE4" stroke="#E7CDBA" stroke-width="0.8"/>
    <circle cx="95.2" cy="33.4" r="1.6" fill="#F5C6A8"/>
  </g>`);

  /* 조명 */
  early.push(lamp(30, 44, 46));
  early.push(lamp(64, 32, 46));

  /* 유리방 바닥 매트 */
  early.push(poly([[2, 3, 0.2], [30, 3, 0.2], [30, 53, 0.2], [2, 53, 0.2]], '#F8E7EE', 'opacity=".85"'));
  early.push(poly([[2, 3, 0.3], [30, 3, 0.3], [30, 53, 0.3], [2, 53, 0.3]], 'none',
    'stroke="#EFD5E0" stroke-width="1.2" stroke-dasharray="4 4"'));

  /* 러그 (뮤즈 발치) */
  early.push(poly([[33, 20, 0.2], [59, 20, 0.2], [59, 41, 0.2], [33, 41, 0.2]], '#EADFF8'));
  early.push(poly([[34.5, 21.5, 0.3], [57.5, 21.5, 0.3], [57.5, 39.5, 0.3], [34.5, 39.5, 0.3]], 'none',
    'stroke="#DDCDF2" stroke-width="1.4" stroke-dasharray="5 4"'));

  /* ── 가구 + 캐릭터 (깊이 정렬) ── */
  // 클로드 유리방 가구
  items.push({ d: 4 + 20 + 31 + 13, s: desk(4, 31, 20, 13, { papers: true }) });
  items.push({ d: 1 + 6 + 4 + 6, s: box(1, 4, 6, 6, 13, 0, { t: '#FBE7D8', l: '#EFCDB6', r: '#E3BCA3' }) });
  items.push({ d: 2.5 + 45 + 4 + 45, s: plant(2.5, 45, 1.05) });

  // 각자 책상
  EMPLOYEES.filter((e) => e.desk).forEach((e) => {
    const dsk = e.desk;
    items.push({ d: dsk.x + dsk.w + dsk.y + dsk.d, s: desk(dsk.x, dsk.y, dsk.w, dsk.d) });
  });

  // 뮤즈 발치 서류 트롤리
  items.push({ d: 58 + 12 + 14 + 10, s: box(58, 12, 5, 6, 10, 0, { t: '#FFF3E7', l: '#F0D6C2', r: '#E4C5AE' }) });

  // 화분들
  items.push({ d: 55 + 6 + 7 + 7, s: plant(55, 8, 1.5) });
  items.push({ d: 5 + 88 + 8 + 8, s: plant(5, 88, 1.2) });
  items.push({ d: 90 + 88 + 6 + 7, s: plant(90, 88, 1.0) });

  EMPLOYEES.forEach((e, i) => {
    items.push({ d: e.seat.x + e.seat.y + 0.5, s: characterSVG(e, i) });
  });

  items.sort((a, b) => a.d - b.d);

  /* 유리 파티션 (반투명, 맨 앞) */
  const GH = 42;
  let glass = '';
  glass += poly([[32, 0, 0], [32, 56, 0], [32, 56, GH], [32, 0, GH]], 'url(#glassGrad)');
  glass += poly([[0, 56, 0], [32, 56, 0], [32, 56, GH], [0, 56, GH]], 'url(#glassGrad)');
  const frame = 'stroke="#F1D8C9" stroke-width="2.2" stroke-linecap="round" fill="none"';
  glass += line3([32, 0, GH], [32, 56, GH], frame);
  glass += line3([0, 56, GH], [32, 56, GH], frame);
  glass += line3([32, 0, 0], [32, 56, 0], 'stroke="#EFD3C2" stroke-width="2.6" stroke-linecap="round"');
  glass += line3([0, 56, 0], [32, 56, 0], 'stroke="#EFD3C2" stroke-width="2.6" stroke-linecap="round"');
  [14, 28, 42].forEach((py) => {
    glass += line3([32, py, 0], [32, py, GH], 'stroke="#F5E1D5" stroke-width="1.6"');
  });
  glass += line3([32, 0, 0], [32, 0, GH], 'stroke="#F5E1D5" stroke-width="2.4"');
  glass += line3([32, 56, 0], [32, 56, GH], 'stroke="#F5E1D5" stroke-width="2.4"');
  // 출입문
  glass += line3([11, 56, 0], [11, 56, GH], 'stroke="#F5E1D5" stroke-width="2"');
  glass += line3([23, 56, 0], [23, 56, GH], 'stroke="#F5E1D5" stroke-width="2"');
  const hd = P(21, 56, 20);
  glass += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="2.2" fill="#E0B9A4"/>`;
  // 유리 반사
  glass += poly([[32, 6, 6], [32, 20, 6], [32, 12, 38], [32, 2, 38]], '#FFFFFF', 'opacity=".3"');
  glass += poly([[6, 56, 4], [18, 56, 4], [11, 56, 36], [3, 56, 36]], '#FFFFFF', 'opacity=".22"');

  return { early: early.join(''), items: items.map((i) => i.s).join(''), glass };
}

/* ────────────────────────────────────────────────
   6. 상태
   ──────────────────────────────────────────────── */
const state = {
  mode: 'demo',
  filter: 'all',
  selected: 'muse',
  live: false,
  lastSync: Date.now(),
  people: EMPLOYEES.map((e) => ({ ...e })),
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
      <stop offset="0" stop-color="#F9E8D0"/><stop offset="0.5" stop-color="#F0D2B0"/><stop offset="1" stop-color="#E5BD97"/>
    </linearGradient>
    <linearGradient id="wallL" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FDEEE2"/><stop offset="1" stop-color="#F4D3C1"/>
    </linearGradient>
    <linearGradient id="wallR" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF5EC"/><stop offset="1" stop-color="#F7DBCB"/>
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#E3F1F5" stop-opacity="0.9"/>
      <stop offset="0.55" stop-color="#CFE4EC" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#EDF6F8" stop-opacity="0.78"/>
    </linearGradient>
    <linearGradient id="winGrad" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#EDF7F9"/><stop offset="1" stop-color="#D2E8EF"/>
    </linearGradient>
    <linearGradient id="screenSurface" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E3F4FF"/><stop offset="1" stop-color="#A6D3F4"/>
    </linearGradient>
    <radialGradient id="screenGlow">
      <stop offset="0" stop-color="#BFE6FF" stop-opacity=".9"/><stop offset="1" stop-color="#BFE6FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lampGlow">
      <stop offset="0" stop-color="#FFE2B8" stop-opacity=".6"/><stop offset="1" stop-color="#FFE2B8" stop-opacity="0"/>
    </radialGradient>
    ${EMPLOYEES.map((e) => `<linearGradient id="g-${e.id}" x1="0.15" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${mix(e.color, '#ffffff', 0.45)}"/>
      <stop offset="0.55" stop-color="${e.color}"/>
      <stop offset="1" stop-color="${mix(e.color, '#3d2350', 0.24)}"/>
    </linearGradient>`).join('')}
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
      const top = ((by - 41 * s - 34) / VB.h) * 100;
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
  while (picks.size < Math.min(3, pool.length)) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) picks.add(pick.id);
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

/* ── 패널 ── */
function renderPanel() {
  const p = state.people.find((x) => x.id === state.selected) || state.people[0];
  const c1 = mix(p.color, '#ffffff', 0.42);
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
      <div class="avatar" style="--c1:${c1};--c2:${p.color}" aria-hidden="true">
        <span class="av-eye"></span><span class="av-eye"></span>
      </div>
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
      <button type="button" data-act="next">다음 일 맡기기</button>
      <button type="button" data-act="rest">잠깐 쉬기</button>
    </div>
    <p class="p-note">${note}</p>
  `;

  panelEl.querySelectorAll('[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => onAction(p.id, btn.dataset.act));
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

/* ────────────────────────────────────────────────
   7. 부팅
   ──────────────────────────────────────────────── */
renderScene();
renderBubbles();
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
