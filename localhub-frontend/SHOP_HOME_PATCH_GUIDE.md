# #SHOP 홈 화면 패치 적용 안내

## 적용된 핵심 변경

- 첫 화면: 왼쪽 핑크 / 오른쪽 흰색 배경, 투명한 기울어진 지도 이미지 배치
- 히어로 지도 위 성심당·은행동 지하상가·중앙시장 마커 및 hover 안내창
- 스크롤 후 실제 Leaflet 지도가 화면 전체를 채우는 구조
- 실제 지도 왼쪽 쇼핑 장소 목록 패널 추가
- 장소 카드 클릭 시 해당 마커로 이동
- 선택 장소가 목록 최상단으로 이동
- 장소별 `후기 보기` 이동
- 메인 챗봇 열기/닫기 지원
- 챗봇 닫기 X 버튼 중복 제거
- 지도 장소 선택 시 홈 최상단으로 이동하던 문제 수정
- 사이트 노출 이름을 `#SHOP`으로 변경
- 목업 장소 8개 및 챗봇 추천 3개 추가

## 교체/추가 파일

- `index.html`
- `src/App.vue`
- `src/assets/shop-hero-map.png`
- `src/components/AppHeader.vue`
- `src/components/ChatbotWidget.vue`
- `src/components/MapViewer.vue`
- `src/components/ShoppingLocationPanel.vue`
- `src/mocks/mockData.js`
- `src/router/index.js`
- `src/services/mockApi.js`
- `src/stores/chatSession.js`
- `src/views/BoardView.vue`
- `src/views/HomeView.vue`

## 목업 모드 실행

`localhub-frontend/.env`:

```env
VITE_USE_MOCK_API=true
VITE_API_BASE_URL=http://localhost:8000
```

환경변수 변경 후 개발 서버 재시작:

```bash
npm run dev
```

이전에 브라우저에 저장된 목업 게시글을 초기화하려면 Console에서 실행:

```javascript
localStorage.removeItem('localhub:mock-posts:v1')
location.reload()
```

## 확인 경로

- 홈 첫 화면: `/`
- 스크롤 후 실제 지도: `/#shop-explorer`
- 게시판: `/board`

## 빌드 확인

```bash
npm run build
```

패치본은 Vite production build를 통과했습니다.
