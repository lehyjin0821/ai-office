/* ══════════════════════════════════════════════════════════════
   firebase-config.js — Firebase 실시간 연동
   ──────────────────────────────────────────────────────────────
   프로젝트: white-hye-s-ai-company
   Firestore 컬렉션: office_status

   문서 ID       : muse · claude · pickle-1 · pickle-2 · pickle-3 · pickle-4 · pickle-5
                   (pickle1 처럼 붙여 써도 인식합니다)
   문서 필드
     status      'working' | 'idle'
     task        string    지금 하는 일
     bubble      string    말풍선에 띄울 한마디 (speech 도 인식)
     progress    number    0 ~ 100        (선택)
     since       string    예: '12분째'     (선택)
     updatedAt   timestamp

   ※ 컬렉션이 비어 있거나 권한/네트워크 오류가 나도 페이지는 데모 상태로
     정상 동작합니다. (app.js 가 상태 배지로 현재 모드를 알려 줍니다)
   ══════════════════════════════════════════════════════════════ */

export const firebaseConfig = {
  apiKey: 'AIzaSyBdU4IKujVnXvWbuTlH7FnS11H3LEHlrKc',
  authDomain: 'white-hye-s-ai-company.firebaseapp.com',
  projectId: 'white-hye-s-ai-company',
  storageBucket: 'white-hye-s-ai-company.firebasestorage.app',
  messagingSenderId: '428530772274',
  appId: '1:428530772274:web:c03637f178cf11ce70cf2b',
  measurementId: 'G-HNKGSE63EF',
};

export const OFFICE_COLLECTION = 'office_status';

const SDK_VERSION = '10.12.2';
const SDK_BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

/** 설정값이 채워져 있는지 확인합니다. */
export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
  );
}

/**
 * Firestore 의 office_status 컬렉션을 실시간 구독합니다.
 *
 * onStatus 로 전달되는 mode
 *   'connecting' : 연결 시도 중
 *   'live'       : 구독 성공 (문서 개수는 count)
 *   'error'      : 권한·네트워크·설정 오류 → 데모 표시 유지
 *
 * @param {{onSnapshot?: (docs: object[]) => void,
 *          onStatus?: (state: {mode: string, count?: number, error?: unknown}) => void}} handlers
 * @returns {Promise<{mode: string, unsubscribe?: () => void}>}
 */
export async function connectOfficeStatus(handlers = {}) {
  const { onSnapshot, onStatus } = handlers;

  if (!isFirebaseConfigured()) {
    onStatus?.({ mode: 'demo' });
    return { mode: 'demo' };
  }

  onStatus?.({ mode: 'connecting' });

  try {
    const [{ initializeApp }, fs] = await Promise.all([
      import(/* @vite-ignore */ `${SDK_BASE}/firebase-app.js`),
      import(/* @vite-ignore */ `${SDK_BASE}/firebase-firestore.js`),
    ]);

    const app = initializeApp(firebaseConfig);
    const db = fs.getFirestore(app);
    const col = fs.collection(db, OFFICE_COLLECTION);

    const unsubscribe = fs.onSnapshot(
      col,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        onStatus?.({ mode: 'live', count: docs.length });
        onSnapshot?.(docs);
      },
      (error) => {
        // 규칙 미설정 / DB 미생성 / 오프라인 → 화면은 데모 상태 유지
        console.warn('[office] Firestore 구독 실패, 데모 모드로 표시합니다.', error);
        onStatus?.({ mode: 'error', error });
      }
    );

    return { mode: 'live', unsubscribe };
  } catch (error) {
    console.warn('[office] Firebase 초기화 실패, 데모 모드로 표시합니다.', error);
    onStatus?.({ mode: 'error', error });
    return { mode: 'error' };
  }
}

/** (참고) office_status 문서 형태 예시 */
export const officeStatusExample = {
  status: 'working',
  task: '히로시마 일정 점검',
  bubble: '3시에 다 같이 모여!',
  progress: 68,
  since: '12분째',
};
