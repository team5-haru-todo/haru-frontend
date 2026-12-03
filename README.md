<div align="center">

# 하루한개 (Haru)

**쌓아둔 할 일 대신, 지금 할 한 개에 집중하게 돕는 투두 앱**

완벽하지 않아도 괜찮아요. 오늘의 '한 개'만 해내도 충분합니다.

</div>

<br>

## 프로젝트 소개

할 일이 쌓일수록 커지는 부담을 줄이기 위해 만든 투두 앱입니다.
할 일은 메모장에 쌓아두고, 홈에서는 지금 할 한 개에만 집중합니다.
4인 팀으로 리서치부터 TestFlight 베타 배포까지 진행했습니다.

<br>

## 주요 기능

| 기능 | 설명 |
|---|---|
| **오늘의 한 개** | 홈에서 지금 할 일 하나만 적고 바로 시작 |
| **메모장** | 할 일은 메모장에 쌓아두고, 필요할 때 '시작'으로 꺼내기 |
| **완료 & 한 개 더** | 완료 화면에서 오늘 완료한 개수 확인, '한 개 더 하기'로 메모장 바텀시트에서 바로 이어가기 |
| **부담 없는 자정 정리** | 끝내지 못한 할 일은 자정에 메모장으로 돌아가 오늘의 압박으로 남지 않음 |
| **체크 스트릭 · 캘린더** | 주간 체크 스트릭과 캘린더로 해낸 날을 기록 |
| **알림** | 오전 응원, 저녁 리마인드 푸시 알림 |
| **게스트 모드 · 소셜 로그인** | 회원가입 없이 바로 시작, 이후 카카오·Apple 계정으로 연동해 기록 유지 |
| **튜토리얼** | 첫 사용자를 위한 온보딩, 코치마크, 메모장 튜토리얼 |

<br>

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| **Frontend** | React Native 0.81, Expo SDK 54, Expo Router, TypeScript |
| **상태 관리 · 통신** | Zustand, Axios (토큰 자동 재발급 인터셉터) |
| **인증** | Kakao Login, Sign in with Apple, Expo SecureStore |
| **알림** | Firebase Cloud Messaging, Expo Notifications |
| **Backend** | Spring Boot, PostgreSQL → [haru-backend](https://github.com/team5-haru-todo/haru-backend) |
| **배포 · 협업** | Xcode Archive · TestFlight, GitHub Actions, Jira, Figma |

<br>

## 팀 소개

| 김다은 | 조아영 | 최희원 | 정윤서 |
|:---:|:---:|:---:|:---:|
| [@kimdevlab1](https://github.com/kimdevlab1) | [@Jay000005](https://github.com/Jay000005) | [@CHW0n](https://github.com/CHW0n) | [@kyokyonim](https://github.com/kyokyonim) |
| **팀 리드 · 인증/온보딩/설정** | **인프라 · 메모장** | **메인** | **캘린더 · 알림** |
| 인증·온보딩·설정 담당<br>마이페이지 디자인 및 기능 구현<br>Refresh Token 인증 구조 설계<br>게스트 로그인 정책 설계 및 구현<br>회원 탈퇴 / 계정 관리<br>이용약관 | 인프라 담당<br>Task 도메인 API 및 데이터 처리<br>메모장(Task) UI<br>CI/CD 파이프라인 | 메인 담당<br>메인 도메인 API 설계<br>메인 UI 구현 | 캘린더 & 마이페이지 퍼블리싱<br>캘린더·알림 DB 및 API 설계<br>FCM 및 Expo Notifications 설정<br>캘린더·알림 도메인 |

<br>

## 진행 과정

| 날짜 | 내용 |
|---|---|
| 2026.06.20 | 개발 시작 |
| 2026.06.27 | 1차 개발 완료 |
| 2026.07.13 | TestFlight 베타 배포 · 유저 테스트 |
| 이후 | 베타 피드백을 바탕으로 온보딩, 게스트 로그인 정책, 완료 화면('한 개 더 하기') 개선 |

<br>

## 프로젝트 구조

```
app/                  # Expo Router 화면 (파일 기반 라우팅)
├── (auth)/           # 로그인 · 약관 동의
├── (tutorial)/       # 온보딩 · 튜토리얼
├── (tabs)/           # 홈 · 메모장 · 캘린더 · 마이페이지
└── ...               # 완료, 계정 관리, 탈퇴 등
src/
├── api/              # API 클라이언트 · 도메인별 요청
├── components/       # 공통 · 화면별 컴포넌트
├── store/            # Zustand 전역 상태
├── hooks/  services/  lib/  context/
└── constants/        # 디자인 토큰 (색상 · 타이포그래피)
```

<br>

## 실행 방법

```bash
git clone https://github.com/team5-haru-todo/haru-frontend.git
cd haru-frontend
npm install
```

프로젝트 루트에 `.env.local`을 만들고 API 주소를 넣습니다.

```
EXPO_PUBLIC_API_URL=<백엔드 서버 주소>
```

카카오 로그인 · Firebase 등 네이티브 모듈을 사용하므로 Expo Go 대신 개발 빌드로 실행합니다.

```bash
npx expo run:ios
```

<br>

## 브랜치 전략

```
main        # 배포 기준
└── develop # 통합 · 테스트
    └── feature/*  # 기능별 작업 → develop으로 PR
```
