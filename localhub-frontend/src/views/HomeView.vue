<script setup>
import {
  computed,
  nextTick,
  onMounted,
  ref,
  watch,
} from 'vue'
import {
  useRoute,
  useRouter,
} from 'vue-router'

import ChatbotWidget from '../components/ChatbotWidget.vue'
import MapViewer from '../components/MapViewer.vue'
import ShoppingLocationPanel from '../components/ShoppingLocationPanel.vue'
import { getLocations } from '../services/api'
import heroMapImage from '../assets/shop-hero-map.png'

const route = useRoute()
const router = useRouter()

const locations = ref([])
const selectedLocationId = ref(null)
const isLoadingLocations = ref(false)
const locationsError = ref('')
const visibleLocationIds = ref(null)

const panelLocations = computed(() => {
  if (!Array.isArray(visibleLocationIds.value)) {
    return locations.value
  }

  const visibleIds = new Set(
    visibleLocationIds.value.map(Number),
  )

  return locations.value.filter((location) => {
    return visibleIds.has(Number(location.id))
  })
})

const isLocationPanelOpen = ref(
  typeof window === 'undefined'
    ? true
    : window.innerWidth > 768,
)

function getApiErrorMessage(
  error,
  fallbackMessage,
) {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  return fallbackMessage
}

function extractLocations(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data?.items)) {
    return data.items
  }

  if (Array.isArray(data?.locations)) {
    return data.locations
  }

  return []
}

async function loadLocations() {
  isLoadingLocations.value = true
  visibleLocationIds.value = null
  locationsError.value = ''

  try {
    const response = await getLocations()
    locations.value = extractLocations(
      response.data,
    )

    applyQueryLocation()
  } catch (error) {
    locations.value = []
    locationsError.value = getApiErrorMessage(
      error,
      '쇼핑 장소를 불러오지 못했습니다.',
    )
  } finally {
    isLoadingLocations.value = false
  }
}

function applyQueryLocation() {
  const rawLocationId =
    route.query.location_id

  if (
    rawLocationId === undefined ||
    rawLocationId === null ||
    rawLocationId === ''
  ) {
    selectedLocationId.value = null
    return
  }

  const queryLocationId = Number(
    rawLocationId,
  )

  if (
    !Number.isInteger(queryLocationId) ||
    queryLocationId <= 0
  ) {
    selectedLocationId.value = null
    return
  }

  const exists = locations.value.some(
    (location) =>
      Number(location.id) === queryLocationId,
  )

  selectedLocationId.value = exists
    ? queryLocationId
    : null
}


function handleVisibleLocationsChange(locationIds) {
  visibleLocationIds.value = Array.isArray(locationIds)
    ? locationIds
    : null
}

async function handleSelectLocation(location) {
  const locationId = Number(location?.id)

  if (
    !Number.isInteger(locationId) ||
    locationId <= 0
  ) {
    return
  }

  selectedLocationId.value = locationId
  isLocationPanelOpen.value = true

  if (
    String(route.query.location_id ?? '') ===
    String(locationId)
  ) {
    return
  }

  // 같은 홈 화면에서 query만 교체한다.
  // router의 scrollBehavior가 현재 스크롤 위치를 유지한다.
  await router.replace({
    name: 'home',
    query: {
      ...route.query,
      location_id: String(locationId),
    },
    hash: route.hash,
  })
}

async function clearSelectedLocation() {
  selectedLocationId.value = null

  const nextQuery = {
    ...route.query,
  }

  delete nextQuery.location_id

  await router.replace({
    name: 'home',
    query: nextQuery,
    hash: route.hash,
  })
}

async function scrollToExplorer() {
  await nextTick()

  document
    .querySelector('#shop-explorer')
    ?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
}

async function selectHeroLocation(keyword) {
  const matchedLocation =
    locations.value.find((location) =>
      String(location.title ?? '').includes(
        keyword,
      ),
    ) ?? locations.value[0]

  if (matchedLocation) {
    await handleSelectLocation(
      matchedLocation,
    )
  }

  await scrollToExplorer()
}

watch(
  [
    () => route.query.location_id,
    () => locations.value.length,
  ],
  applyQueryLocation,
)

onMounted(() => {
  loadLocations()
})
</script>

<template>
  <div class="home-view">
    <section
      class="shop-hero"
      aria-labelledby="shop-hero-title"
    >
      <div class="shop-hero__copy">
        <p class="shop-hero__eyebrow">
          DAEJEON · CHUNGCHEONG
        </p>

        <h1
          id="shop-hero-title"
          class="shop-hero__title"
        >
          대전 충청 쇼핑 커뮤니티
        </h1>

        <p class="shop-hero__lead">
          장소 추천과 실제 후기를
          한 번에 확인하세요.
        </p>

        <p class="shop-hero__description">
          지도에서 쇼핑 장소를 확인하고,
          #SHOP 쇼핑 가이드에게 궁금한 정보를 물어보세요.
        </p>

        <button
          type="button"
          class="shop-hero__scroll-button"
          @click="scrollToExplorer"
        >
          쇼핑 장소 둘러보기
          <span aria-hidden="true">↓</span>
        </button>
      </div>

      <div
        class="shop-hero__art"
        aria-label="대전 쇼핑 지도 미리보기"
      >
        <div class="shop-hero__map-stage">
          <img
            :src="heroMapImage"
            alt="기울어진 대전 쇼핑 지도"
            class="shop-hero__map-image"
          >

          <button
            type="button"
            class="hero-pin hero-pin--sungsimdang"
            aria-label="성심당 본점 지도에서 보기"
            @click="selectHeroLocation('성심당')"
          >
            <span class="hero-pin__head" />
            <span class="hero-pin__tooltip">
              <strong>성심당 본점</strong>
              <span>대전 중구 은행동</span>
              <span>대표 빵과 굿즈 후기를 확인해 보세요.</span>
            </span>
          </button>

          <span
            class="hero-pin hero-pin--underground hero-pin--decorative"
            aria-hidden="true"
          >
            <span class="hero-pin__head" />
          </span>

          <span
            class="hero-pin hero-pin--market hero-pin--decorative"
            aria-hidden="true"
          >
            <span class="hero-pin__head" />
          </span>
        </div>
      </div>
    </section>

    <section
      id="shop-explorer"
      class="shop-explorer"
      aria-label="#SHOP 지도와 쇼핑 가이드"
    >
      <div class="shop-explorer__map">
        <MapViewer
          fullscreen
          :locations="locations"
          :selected-location-id="
            selectedLocationId
          "
          :loading="isLoadingLocations"
          :error-message="locationsError"
          @select-location="handleSelectLocation"
          @visible-locations-change="
            handleVisibleLocationsChange
          "
          @retry="loadLocations"
        />
      </div>

      <button
        v-if="!isLocationPanelOpen"
        type="button"
        class="shop-explorer__location-toggle"
        @click="isLocationPanelOpen = true"
      >
        <span aria-hidden="true">⌖</span>
        쇼핑 장소 목록
      </button>

      <aside
        v-if="isLocationPanelOpen"
        class="shop-explorer__locations"
      >
        <ShoppingLocationPanel
          :locations="panelLocations"
          :selected-location-id="
            selectedLocationId
          "
          :loading="isLoadingLocations"
          :error-message="locationsError"
          @select-location="handleSelectLocation"
          @clear-selection="clearSelectedLocation"
          @retry="loadLocations"
          @close="isLocationPanelOpen = false"
        />
      </aside>

      <aside class="shop-explorer__chat">
        <ChatbotWidget
          mode="docked"
          @select-location="handleSelectLocation"
        />
      </aside>
    </section>
  </div>
</template>

<style scoped>
.home-view {
  width: 100%;
}

.shop-hero {
  position: relative;
  isolation: isolate;

  overflow: hidden;

  width: 100%;
  min-height: 100svh;

  background:
    linear-gradient(
      90deg,
      var(--color-primary) 0%,
      var(--color-primary) 62%,
      #ffffff 62%,
      #ffffff 100%
    );
}

/* 첫 화면과 실제 지도 사이에 얇은 음영을 넣어 경계를 부드럽게 만든다. */
.shop-hero::after {
  position: absolute;
  z-index: 4;
  right: 0;
  bottom: 0;
  left: 0;

  height: 110px;

  background:
    linear-gradient(
      180deg,
      transparent 0%,
      rgb(24 33 43 / 8%) 100%
    );

  content: "";
  pointer-events: none;
}

.shop-hero__copy {
  position: relative;
  z-index: 3;

  display: flex;
  align-items: flex-start;
  flex-direction: column;
  justify-content: center;

  width: min(46vw, 660px);
  min-height: 100svh;
  padding:
    126px
    24px
    70px
    clamp(42px, 6vw, 96px);

  color: #ffffff;
}

.shop-hero__eyebrow {
  margin: 0 0 14px;

  color: rgb(255 255 255 / 74%);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.shop-hero__title {
  margin: 0;

  font-size: clamp(38px, 4.8vw, 68px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -2.4px;
  word-break: keep-all;
}

.shop-hero__lead {
  max-width: 560px;
  margin: 14px 0 0;

  font-size: clamp(27px, 3vw, 43px);
  font-weight: 850;
  line-height: 1.18;
  letter-spacing: -1.5px;
  word-break: keep-all;
}

.shop-hero__description {
  max-width: 450px;
  margin: 28px 0 0;

  color: rgb(255 255 255 / 86%);
  font-size: clamp(15px, 1.4vw, 19px);
  line-height: 1.75;
  word-break: keep-all;
}

.shop-hero__scroll-button {
  display: inline-flex;
  align-items: center;
  gap: 10px;

  min-height: 48px;
  padding: 0 20px;
  margin-top: 34px;

  border: 1px solid rgb(255 255 255 / 72%);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: #ffffff;
  box-shadow: 0 12px 30px rgb(103 0 50 / 20%);

  font-size: 14px;
  font-weight: 800;

  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.shop-hero__scroll-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgb(103 0 50 / 26%);
}

.shop-hero__art {
  position: absolute;
  z-index: 2;
  inset: 0;

  pointer-events: none;
}

/*
 * 지도 원본의 가장 위 꼭짓점은 이미지 가로 약 49% 지점에 있다.
 * stage의 left와 translateX를 함께 사용해 꼭짓점은 화면 약 64%에 고정하고,
 * stage 크기만 키워 왼쪽 아래 절단면이 화면 밖으로 더 빠지게 했다.
 */
.shop-hero__map-stage {
  position: absolute;
  top: -2px;
  left: 64%;

  width: clamp(1600px, 132vw, 2200px);
  aspect-ratio: 2048 / 1433;

  transform: translateX(-49.1%);
  transform-origin: 49.1% 0;

  pointer-events: none;
}

.shop-hero__map-image {
  display: block;

  width: 100%;
  height: auto;

  filter: drop-shadow(
    0 46px 46px rgb(21 25 33 / 28%)
  );

  pointer-events: none;
  user-select: none;
}

.hero-pin {
  position: absolute;
  z-index: 5;

  width: 34px;
  height: 42px;
  padding: 0;

  border: 0;
  background: transparent;

  pointer-events: auto;
}

.hero-pin--decorative {
  pointer-events: none;
}

.hero-pin__head {
  position: absolute;
  inset: 0 auto auto 0;

  width: 32px;
  height: 32px;

  border: 4px solid #ffffff;
  border-radius: 50% 50% 50% 0;
  background-color: var(--color-primary-strong);
  box-shadow: 0 8px 18px rgb(60 0 30 / 30%);

  transform: rotate(-45deg);
  transition: transform 0.16s ease;
}

.hero-pin__head::after {
  position: absolute;
  top: 50%;
  left: 50%;

  width: 8px;
  height: 8px;

  border-radius: 50%;
  background-color: #ffffff;

  content: "";
  transform:
    translate(-50%, -50%)
    rotate(45deg);
}

.hero-pin:hover .hero-pin__head,
.hero-pin:focus-visible .hero-pin__head {
  transform: rotate(-45deg) scale(1.13);
}

.hero-pin__tooltip {
  position: absolute;
  z-index: 6;
  bottom: calc(100% + 13px);
  left: 50%;

  display: flex;
  flex-direction: column;
  gap: 5px;

  width: 230px;
  padding: 14px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-medium);

  color: var(--color-text);
  background-color: rgb(255 255 255 / 97%);
  box-shadow: var(--shadow-medium);

  text-align: left;
  transform: translateX(-50%);

  animation: hero-tooltip-float 2.8s ease-in-out infinite;
}

.hero-pin__tooltip::after {
  position: absolute;
  bottom: -8px;
  left: 50%;

  width: 14px;
  height: 14px;

  border-right: 1px solid var(--color-primary-border);
  border-bottom: 1px solid var(--color-primary-border);
  background-color: #ffffff;

  content: "";
  transform:
    translateX(-50%)
    rotate(45deg);
}

.hero-pin__tooltip strong {
  color: var(--color-primary-strong);
  font-size: 15px;
}

.hero-pin__tooltip span {
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.45;
}

@keyframes hero-tooltip-float {
  0%,
  100% {
    translate: 0 0;
  }

  50% {
    translate: 0 -5px;
  }
}

/* 마커는 stage 기준 좌표라 이미지가 커져도 지도 위 위치를 유지한다. */
.hero-pin--sungsimdang {
  top: 25%;
  left: 51%;
}

.hero-pin--underground {
  top: 53%;
  left: 39%;
}

.hero-pin--market {
  top: 67%;
  left: 60%;
}

.shop-explorer {
  position: relative;
  z-index: 5;
  isolation: isolate;

  overflow: hidden;

  width: 100%;
  height: 100vh;
  height: 100dvh;
  min-height: 720px;
  margin-top: -42px;

  border-radius: 42px 42px 0 0;
  background-color: #eef1f3;
  box-shadow: 0 -22px 58px rgb(20 30 42 / 18%);

  scroll-margin-top: 0;
}

.shop-explorer__map {
  position: absolute;
  z-index: 0;
  inset: 0;

  width: 100%;
  height: 100%;
  min-height: 100%;
}

.shop-explorer__locations {
  position: absolute;
  z-index: 650;
  top: 100px;
  bottom: 22px;
  left: 22px;

  width: min(340px, calc(100vw - 44px));
}

.shop-explorer__location-toggle {
  position: absolute;
  z-index: 650;
  top: 100px;
  left: 22px;

  display: inline-flex;
  align-items: center;
  gap: 8px;

  min-height: 44px;
  padding: 0 15px;

  border: 1px solid var(--color-primary-border);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: rgb(255 255 255 / 96%);
  box-shadow: var(--shadow-medium);

  font-size: 12px;
  font-weight: 800;
}

.shop-explorer__chat {
  position: absolute;
  z-index: 650;
  top: 100px;
  right: 22px;
  bottom: 22px;

  width: min(390px, calc(100vw - 44px));

  pointer-events: none;
}

.shop-explorer__chat :deep(.chatbot-panel),
.shop-explorer__chat :deep(.chatbot-launcher) {
  pointer-events: auto;
}

.shop-explorer__chat :deep(.chatbot-widget),
.shop-explorer__chat :deep(.chatbot-panel) {
  height: 100%;
}

.shop-explorer__chat :deep(.chatbot-panel) {
  max-height: none;
}

@media (max-width: 1100px) {
  .shop-hero__copy {
    width: 48vw;
    padding-left: 42px;
  }

  .shop-hero__title {
    font-size: 44px;
  }

  .shop-hero__lead {
    font-size: 31px;
  }

  .shop-hero__map-stage {
    left: 65%;
    width: clamp(1450px, 145vw, 1900px);
  }

  .shop-explorer__locations {
    width: 305px;
  }

  .shop-explorer__chat {
    width: 350px;
  }
}

@media (max-width: 768px) {
  .shop-hero {
    min-height: 900px;

    background:
      linear-gradient(
        180deg,
        var(--color-primary) 0%,
        var(--color-primary) 53%,
        #ffffff 53%,
        #ffffff 100%
      );
  }

  .shop-hero::after {
    height: 70px;
  }

  .shop-hero__copy {
    justify-content: flex-start;

    width: 100%;
    min-height: 470px;
    padding:
      104px
      24px
      46px;
  }

  .shop-hero__title {
    font-size: 39px;
  }

  .shop-hero__lead {
    max-width: 360px;
    font-size: 29px;
  }

  .shop-hero__description {
    max-width: 350px;
    margin-top: 20px;

    font-size: 15px;
  }

  .shop-hero__scroll-button {
    margin-top: 24px;
  }

  .shop-hero__map-stage {
    top: 43%;
    left: 66%;

    width: 200vw;
  }

  .hero-pin--sungsimdang {
    top: 40%;
  }

  /* 모바일에서는 공간 확보를 위해 성심당 안내창을 숨긴다. */
  .hero-pin--sungsimdang
    > .hero-pin__tooltip {
    display: none !important;
  }

  .shop-explorer {
    height: 100vh;
    height: 100dvh;
    min-height: 100dvh;
    margin-top: -26px;

    border-radius: 26px 26px 0 0;
  }

  .shop-explorer__locations {
    top: 82px;
    right: 12px;
    bottom: 74px;
    left: 12px;

    width: auto;
  }

  .shop-explorer__location-toggle {
    top: 82px;
    left: 12px;
  }

  .shop-explorer__chat {
    top: 82px;
    right: 12px;
    bottom: 74px;
    left: 12px;

    width: auto;
  }
}
</style>
