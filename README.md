# Goods COLLECT 2.0 — Client

React / Vite 기반 개인 굿즈 관리 서비스. 기존 Supabase Auth, Google / Naver OAuth, HashRouter 및 이미지 Storage를 유지합니다.

## 개발 시작

Node.js 24.x 환경에서 `npm ci`, `npm test`, `npm run build`를 실행합니다. `.env.example`을 참고하여 기존 환경 변수를 유지하세요. 서버의 `supabase/goods-v2.sql` 적용과 서버 배포가 먼저 필요합니다.

```sh
npm ci
npm test
npm run dev
npm run build
```

- `/collection`: 소장 굿즈, 상품명/시리즈/보관 위치 검색, 실제 수량 표시
- `/add-goods`: 기존 등록 및 사진 업로드, 추가 필드, 동일 상품 등록 경고
- `/goods/:id`: 상세 및 수정
- `/stats`: 수량 기준 통계
- `/wishlist`: 위시리스트 및 우선순위, 주문 전환
- `/orders`: 예약/결제/배송/수령, 수령 시 컬렉션 자동 등록
- `/budget`: 월간 예산, 연간 월별 지출, 작품·캐릭터별 지출, 수동 환율 계산
- `/sets`: 작품/시리즈/굿즈 종류/캐릭터로 수집 여부 자동 집계
- `/calendar`: 일정 등록, 주문/위시리스트 날짜 연동, D-day

구매가격은 수량 전체의 총액으로 유지합니다. 수령 완료 주문은 컬렉션의 총액으로만 집계합니다. 수집 달성률은 해당 시리즈의 캐릭터별 1종 목표이며, 동일 캐릭터의 여러 버전별 목표는 별도 시리즈로 구분합니다. 환율 계산은 외화 기록을 저장하는 것이 아니라 원화 총액 계산을 지원합니다. 캘린더는 웹 화면 표시 방식으로 외부 알림은 아직 없습니다.

Vercel의 기존 VITE_API_BASE_URL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY 및 OAuth Redirect URL 설정을 변경하지 마세요. 비밀 키를 클라이언트에 넣지 마세요.

기존 맛집 전용 화면과 API 클라이언트는 제거했습니다. 원본 저장소 또는 업로드 원본으로 복원할 수 있습니다. 기존 로그인 테스트와 신규 계산 단위 테스트는 통과했으나 의존성 설치 및 실제 배포 환경 테스트는 별도 필요합니다.
