# 내가 만든 AI 직원 사무실

치와와 직원 7명이 각자 자리에서 일하는 **아이소메트릭 AI 오피스** 웹페이지입니다.
3D 디오라마 이미지(`office-diorama.png`) 위에 직원 이름 배지를 얹고, 배지를 누르면 상세를 보여 줍니다.

- **라이브**: https://lehyjin0821.github.io/ai-office/
- **저장소**: https://github.com/lehyjin0821/ai-office

## 지금 화면에 있는 직원 (7명)

| 직원 | 색 | 자리 | 역할 |
| --- | --- | --- | --- |
| 뮤즈(영상편집) | 분홍 후드 | 화이트보드 앞 스튜디오 | 영상 편집·컷/자막/릴스 |
| 클로드 | 노랑 후드 | 왼쪽 유리방(1인실) | 기획·분석·문서 |
| 피클 1(여행) | 하늘색 후드 | 가운데 뒤 책상 | 여행·일정 |
| 피클 2(혜택) | 민트 후드 | 앞 왼쪽 책상 | 체험단·혜택 |
| 피클 3(콘텐츠) | 크림 후드 | 중앙 오른쪽 책상 | 콘텐츠·SNS |
| 피클 4(쇼핑) | 피치 후드 | 맨 앞 아래 책상 | 쇼핑·생활 |
| 피클 5(가족) | 보라 후드 | 오른쪽 보라 소파 | 가족·연락 |

## 기능

- 평면도 위 이름 배지나 아래 칩을 누르면 오른쪽(모바일은 아래) 패널에 **역할 · 현재 작업 · 진행률 · 최근 처리 내역 · 한마디**가 표시됩니다.
- 배지는 이미지의 % 좌표로 배치되어 어떤 화면 폭에서도 각 치와와 머리 위에 그대로 놓입니다.
- 배지·칩의 점 색으로 상태를 구분합니다 (초록 = 일하는 중, 주황 = 대기 중).
- 상태 필터 **전체 / 일하는 중 / 대기 중** 으로 원하는 직원만 밝게 볼 수 있습니다.
- 데모 모드에서는 11초마다 직원 상태가 조금씩 바뀌어 "살아 있는" 느낌을 줍니다.
- 치와와 직원은 책상 앞 의자에 앉아 앞발로 노트북을 두드리고, 눈 깜빡임·귀 씰룩·숨쉬는 움직임이 계속 돕니다.
- 크리스마스 사무실: 트리(오너먼트·별) · 벽 가랜드와 요정 조명 · 리스 · 선물 상자 · 창밖 눈 풍경 · 내리는 눈(CSS).
- 상태 필터 **전체 / 일하는 중 / 대기 중** 으로 원하는 직원만 밝게 볼 수 있습니다.
- 데모 모드에서는 11초마다 직원 상태가 조금씩 바뀌어 "살아 있는" 느낌을 줍니다.
- 우측 상단 **⚙️ Firebase 연결** 버튼으로 현재 연동 상태와 연결 방법을 확인할 수 있습니다.

## 파일 구성

```
index.html         화면 구조 + Firebase 안내 모달
styles.css         깔끔한 카드형 테마, 이름 배지, 반응형
app.js             직원 데이터 + 배지 좌표 + 패널·필터·데모 로직
office-diorama.png 치와와 3D 디오라마 평면도 이미지 (1344×756)
firebase-config.js Firebase 설정값 + Firestore 실시간 구독 훅
.nojekyll          GitHub Pages 정적 파일 그대로 서빙
```

## Firebase 실시간 연동

이미 Firebase 프로젝트(`white-hye-s-ai-company`)의 `firebaseConfig`가 `firebase-config.js`에 들어가 있습니다.
Firestore에 `office_status` 컬렉션만 만들면 페이지가 자동으로 **LIVE** 로 바뀝니다.

```
1. console.firebase.google.com → white-hye-s-ai-company
2. 빌드 → Firestore Database → 데이터베이스 만들기 (위치: asia-northeast3 서울)
3. office_status 컬렉션에 아래 형태로 문서 추가
```

### 상태 배지가 알려 주는 것

| 배지 | 뜻 |
| --- | --- |
| `DEMO · 데모 모드` | 설정값이 없거나 아직 연결 전 |
| `DEMO · 연결 중…` | Firebase SDK 불러오는 중 |
| `LIVE · 대기 중 · 데모 표시` | 연결은 됐지만 `office_status` 가 비어 있음 (7명 기본 상태 표시) |
| `LIVE · 실시간 수신 중` | 문서를 받아 실제 상태를 표시 중 |
| `OFFLINE · 데모 표시 중` | 권한·네트워크 오류 → 데모 상태 유지 |

### Firestore 데이터 형태

컬렉션 `office_status`, 문서 ID는 `muse`, `claude`, `pickle-1` ~ `pickle-5` 입니다.
(`pickle1` 처럼 붙여 써도 인식합니다.)

```json
{
  "status": "working",
  "task": "히로시마 일정 점검",
  "bubble": "3시에 다 같이 모여!",
  "progress": 68,
  "since": "12분째",
  "updatedAt": "2026-12-17T05:20:00Z"
}
```

- `status` : `working` | `idle` (필수)
- `task` : 지금 하는 일 (패널에 표시)
- `bubble` : 말풍선 한마디 (`speech` 라는 이름도 인식합니다)
- `progress` : 0~100 (선택)
- `since` : 예) `12분째` (선택)

### 보안 규칙 (읽기 공개 · 쓰기는 인증된 사용자만)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /office_status/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

Muse AI 쪽에서 위 형식으로 문서를 갱신하도록 연결하면 오피스가 실시간으로 따라 움직입니다.
컬렉션이 비어 있거나 규칙·네트워크 오류가 나도 페이지는 7명 기본 데모 상태로 정상 동작합니다.

## 로컬에서 보기

정적 파일이라 별도 빌드가 필요 없습니다.

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 배포

`main` 브랜치에 푸시하면 GitHub Pages가 자동으로 다시 빌드합니다.
(저장소 Settings → Pages → Source: `main` / `/ (root)`)
