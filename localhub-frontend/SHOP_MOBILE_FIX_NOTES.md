# #SHOP 모바일 및 지도 이동 수정

## 반영 내용

1. 모바일 히어로 화면에서 성심당 안내창을 마커 아래로 이동해 `쇼핑 장소 둘러보기` 버튼과 겹치지 않도록 수정했습니다.
2. 게시글 상세의 `지도에서 보기` 링크에 `#shop-explorer` 해시를 추가해 홈 상단이 아니라 실제 지도 영역으로 이동하도록 수정했습니다.
3. 쇼핑 장소 목록의 `클릭하면 지도 이동` 문구를 제거했습니다.
4. 장소 목록 헤더 문구를 중립적인 안내 문구로 변경했습니다.
5. ShoppingLocationPanel.vue에 중복되어 있던 CSS 선택자 한 줄을 정리했습니다.

## 적용 방법

현재 프론트엔드 프로젝트 루트에서 이 ZIP을 압축 해제하고 파일을 덮어씁니다.

수정 파일:

- `src/views/HomeView.vue`
- `src/views/PostDetailView.vue`
- `src/components/ShoppingLocationPanel.vue`

적용 후:

```bash
npm run dev
npm run build
```

확인 경로:

- 모바일 홈 `/`
- 게시글 상세 `/posts/{id}`에서 `지도에서 보기`
- 실제 지도 영역 `/#shop-explorer?`가 아니라 `/?location_id={id}#shop-explorer` 형태로 이동하는지 확인
