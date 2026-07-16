<script setup>
import {
  computed,
  nextTick,
  ref,
  watch,
} from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  locations: {
    type: Array,
    default: () => [],
  },
  selectedLocationId: {
    type: [Number, String],
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
})

const emit = defineEmits([
  'select-location',
  'retry',
  'close',
  'clear-selection',
])

const keyword = ref('')
const listElement = ref(null)


const areaDescription = computed(() => {
  if (props.locations.length === 0) {
    return '현재 지도 영역에 쇼핑 장소가 없어요.'
  }

  const areaNames = [
    ...new Set(
      props.locations
        .map((location) =>
          String(location.dong ?? '').trim(),
        )
        .filter(Boolean),
    ),
  ]

  if (areaNames.length === 1) {
    return `${areaNames[0]} 쇼핑 장소를 보여드려요.`
  }

  return '현재 지도 영역의 쇼핑 장소를 보여드려요.'
})

const filteredLocations = computed(() => {
  const normalizedKeyword =
    keyword.value.trim().toLowerCase()

  if (!normalizedKeyword) {
    // API가 보내 준 원래 순서를 그대로 유지한다.
    return [...props.locations]
  }

  return props.locations.filter((location) => {
    const searchableText = [
      location.title,
      location.address,
      location.dong,
      location.category_name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(
      normalizedKeyword,
    )
  })
})

watch(
  () => props.selectedLocationId,
  async (selectedId) => {
    if (!selectedId) {
      return
    }

    await nextTick()

    const list = listElement.value
    const card = list?.querySelector(
      `[data-location-id="${selectedId}"]`,
    )

    if (!list || !card) {
      return
    }

    const listRect = list.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()

    if (cardRect.top < listRect.top) {
      list.scrollBy({
        top: cardRect.top - listRect.top - 12,
        behavior: 'smooth',
      })
    } else if (cardRect.bottom > listRect.bottom) {
      list.scrollBy({
        top: cardRect.bottom - listRect.bottom + 12,
        behavior: 'smooth',
      })
    }
  },
)

function isSelected(location) {
  return (
    Number(location.id) ===
    Number(props.selectedLocationId)
  )
}

function selectLocation(location) {
  emit('select-location', location)
}
</script>

<template>
  <section
    class="location-panel"
    aria-label="쇼핑 장소 목록"
  >
    <header class="location-panel__header">
      <div>
        <p class="location-panel__eyebrow">
          #SHOP LOCATION
        </p>
        <h2>#SHOP 쇼핑 장소</h2>
        <p>
          {{ areaDescription }}
        </p>
      </div>

      <button
        type="button"
        class="location-panel__close"
        aria-label="쇼핑 장소 목록 닫기"
        @click="emit('close')"
      >
        ×
      </button>
    </header>

    <div class="location-panel__toolbar">
      <label
        for="location-search"
        class="visually-hidden"
      >
        쇼핑 장소 검색
      </label>

      <input
        id="location-search"
        v-model="keyword"
        type="search"
        placeholder="장소명·동네 검색"
        autocomplete="off"
      >

      <span>
        {{ filteredLocations.length }}곳
      </span>

      <button
        v-if="selectedLocationId"
        type="button"
        class="location-panel__clear-selection"
        @click="emit('clear-selection')"
      >
        선택 해제
      </button>
    </div>

    <div
      v-if="loading"
      class="location-panel__state"
      aria-live="polite"
    >
      쇼핑 장소를 불러오는 중입니다.
    </div>

    <div
      v-else-if="errorMessage"
      class="location-panel__state location-panel__state--error"
    >
      <p>{{ errorMessage }}</p>
      <button
        type="button"
        class="location-panel__retry"
        @click="emit('retry')"
      >
        다시 시도
      </button>
    </div>

    <div
      v-else
      ref="listElement"
      class="location-panel__list"
    >
      <article
        v-for="location in filteredLocations"
        :key="location.id"
        :data-location-id="location.id"
        class="location-card"
        :class="{
          'location-card--selected':
            isSelected(location),
        }"
      >
        <button
          type="button"
          class="location-card__main"
          @click="selectLocation(location)"
        >
          <span class="location-card__topline">
            <span class="location-card__category">
              {{
                location.category_name ||
                location.dong ||
                '쇼핑'
              }}
            </span>

            <span
              v-if="isSelected(location)"
              class="location-card__selected-badge"
            >
              지도에서 선택됨
            </span>
          </span>

          <strong>{{ location.title }}</strong>

          <span class="location-card__address">
            {{
              location.address ||
              '주소 정보가 없습니다.'
            }}
          </span>

          <span
            v-if="location.dong"
            class="location-card__meta"
          >
            {{ location.dong }}
          </span>
        </button>

        <RouterLink
          :to="{
            name: 'board',
            query: {
              location_id: location.id,
            },
          }"
          class="location-card__review-link"
        >
          이 장소 후기 보기
        </RouterLink>
      </article>

      <div
        v-if="filteredLocations.length === 0"
        class="location-panel__state"
      >
        {{
          keyword.trim()
            ? '검색 결과가 없습니다.'
            : '현재 지도 영역에 쇼핑 장소가 없습니다.'
        }}
      </div>
    </div>
  </section>
</template>

<style scoped>
.visually-hidden {
  position: absolute;

  overflow: hidden;

  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;

  clip: rect(0, 0, 0, 0);
  border: 0;

  white-space: nowrap;
}

.location-panel {
  display: flex;
  overflow: hidden;
  flex-direction: column;

  width: 100%;
  height: 100%;

  border: 1px solid rgb(255 63 159 / 20%);
  border-radius: var(--radius-large);
  background-color: rgb(255 255 255 / 96%);
  box-shadow: var(--shadow-medium);

  backdrop-filter: blur(14px);
}

.location-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;

  padding: 18px 18px 15px;

  border-bottom: 1px solid var(--color-primary-border);
  background-color: var(--color-primary-soft);
}

.location-panel__eyebrow {
  margin: 0 0 5px;

  color: var(--color-primary-strong);
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 0.9px;
}

.location-panel__header h2 {
  margin: 0;

  color: var(--color-primary-strong);
  font-size: 18px;
  letter-spacing: -0.4px;
}

.location-panel__header p:last-child {
  margin: 6px 0 0;

  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.45;
}

.location-panel__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  flex: 0 0 auto;

  width: 32px;
  height: 32px;
  padding: 0;

  border: 0;
  border-radius: 50%;

  color: var(--color-muted);
  background-color: #ffffff;

  font-size: 22px;
  line-height: 1;
}

.location-panel__close:hover {
  color: var(--color-primary-strong);
}

.location-panel__toolbar {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 8px;

  padding: 12px 14px;

  border-bottom: 1px solid var(--color-border);
  background-color: #ffffff;
}

.location-panel__toolbar input {
  min-width: 0;
  min-height: 38px;
  padding: 0 11px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;

  font-size: 12px;
}

.location-panel__toolbar input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
  outline: 0;
}

.location-panel__toolbar span {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.location-panel__clear-selection {
  min-height: 32px;
  padding: 0 9px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-small);

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 10px;
  font-weight: 750;
  white-space: nowrap;
}

.location-panel__list {
  display: flex;
  overflow-y: auto;
  flex: 1;
  flex-direction: column;
  gap: 10px;

  min-height: 0;
  padding: 12px;
}

.location-card {
  overflow: hidden;
  flex: 0 0 auto;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background-color: #ffffff;

  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.16s ease;
}

.location-card:hover {
  border-color: var(--color-primary-border);
  box-shadow: var(--shadow-small);
  transform: translateY(-1px);
}

.location-card--selected {
  border-color: var(--color-primary);
  background-color: #fffafd;
  box-shadow: 0 0 0 2px var(--color-primary-soft);
}

.location-card__main {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 6px;

  width: 100%;
  padding: 13px 13px 11px;

  border: 0;

  color: var(--color-text);
  background-color: transparent;

  text-align: left;
}

.location-card__topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  width: 100%;
}

.location-card__selected-badge,
.location-card__category {
  display: inline-flex;
  align-items: center;

  min-height: 23px;
  padding: 0 8px;

  border-radius: 999px;

  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.location-card__selected-badge {
  color: #ffffff;
  background-color: var(--color-primary-strong);
}

.location-card__category {
  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);
}

.location-card strong {
  font-size: 14px;
  line-height: 1.45;
}

.location-card__address {
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.55;
}

.location-card__meta {
  color: var(--color-primary-strong);
  font-size: 10px;
  font-weight: 700;
}

.location-card__review-link {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 38px;
  margin: 0 12px 12px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-small);

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 12px;
  font-weight: 800;
}

.location-card__review-link:hover {
  border-color: var(--color-primary);
  color: #ffffff;
  background-color: var(--color-primary-strong);
}

.location-panel__state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;

  flex: 1;
  min-height: 160px;
  padding: 24px;

  color: var(--color-muted);

  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}

.location-panel__state p {
  margin: 0;
}

.location-panel__state--error {
  color: var(--color-danger);
}

.location-panel__retry {
  min-height: 34px;
  padding: 0 13px;

  border: 0;
  border-radius: var(--radius-small);

  color: #ffffff;
  background-color: var(--color-primary-strong);

  font-size: 11px;
  font-weight: 750;
}
</style>
