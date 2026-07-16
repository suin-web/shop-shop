<script setup>
import {
  computed,
  ref,
  watch,
} from 'vue'
import {
  RouterLink,
  useRoute,
  useRouter,
} from 'vue-router'

import PostCard from '../components/PostCard.vue'

import {
  getLocations,
  getPosts,
} from '../services/api'

const route = useRoute()
const router = useRouter()

const posts = ref([])

const keywordInput = ref('')
const appliedKeyword = ref('')

const currentPage = ref(1)
const pageSize = 10

const totalItems = ref(0)
const totalPages = ref(1)

const isLoading = ref(false)
const loadError = ref('')

const locationFilterTitle = ref('')

const locationFilterId =
  computed(() => {
    const value =
      Number(
        route.query.location_id,
      )

    if (
      !Number.isInteger(value) ||
      value <= 0
    ) {
      return null
    }

    return value
  })

const paginatedPosts =
  computed(() => posts.value)

const pageNumbers =
  computed(() => {
    return Array.from(
      {
        length:
          totalPages.value,
      },
      (_, index) =>
        index + 1,
    )
  })

function getApiErrorMessage(
  error,
  fallbackMessage,
) {
  const detail =
    error?.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  return fallbackMessage
}

async function loadLocationFilterTitle() {
  if (!locationFilterId.value) {
    locationFilterTitle.value = ''
    return
  }

  try {
    const response =
      await getLocations()

    const locations =
      Array.isArray(response.data)
        ? response.data
        : []

    const location =
      locations.find(
        (item) =>
          Number(item.id) ===
          locationFilterId.value,
      )

    locationFilterTitle.value =
      location?.title ||
      `장소 #${locationFilterId.value}`
  } catch (error) {
    locationFilterTitle.value =
      `장소 #${locationFilterId.value}`
  }
}

async function loadPosts() {
  isLoading.value = true
  loadError.value = ''

  try {
    const params = {
      page: currentPage.value,
      size: pageSize,
    }

    if (appliedKeyword.value) {
      params.keyword =
        appliedKeyword.value
    }

    if (locationFilterId.value) {
      params.location_id =
        locationFilterId.value
    }

    const response =
      await getPosts(params)

    const responseData =
      response?.data ?? {}

    posts.value =
      Array.isArray(
        responseData.items,
      )
        ? responseData.items
        : []

    const pagination =
      responseData.pagination ?? {}

    totalItems.value =
      Number(
        pagination.total ??
        posts.value.length,
      )

    totalPages.value =
      Math.max(
        1,
        Number(
          pagination.total_pages ??
          1,
        ),
      )
  } catch (error) {
    posts.value = []
    totalItems.value = 0
    totalPages.value = 1

    loadError.value =
      getApiErrorMessage(
        error,
        '게시글 목록을 불러오지 못했습니다.',
      )
  } finally {
    isLoading.value = false
  }
}

watch(
  () => route.query.location_id,
  async () => {
    currentPage.value = 1

    await Promise.all([
      loadLocationFilterTitle(),
      loadPosts(),
    ])
  },
  {
    immediate: true,
  },
)

async function handleSearch() {
  appliedKeyword.value =
    keywordInput.value.trim()

  currentPage.value = 1

  await loadPosts()
}

async function clearSearch() {
  keywordInput.value = ''
  appliedKeyword.value = ''
  currentPage.value = 1

  await loadPosts()
}

async function goToPage(page) {
  if (
    page < 1 ||
    page > totalPages.value ||
    page === currentPage.value
  ) {
    return
  }

  currentPage.value = page

  await loadPosts()

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

function clearLocationFilter() {
  const nextQuery = {
    ...route.query,
  }

  delete nextQuery.location_id

  router.push({
    name: 'board',
    query: nextQuery,
  })
}

function getDisplayNumber(index) {
  const absoluteIndex =
    (
      currentPage.value - 1
    ) * pageSize + index

  return (
    totalItems.value -
    absoluteIndex
  )
}
</script>

<template>
  <section class="page board-page">
    <nav
      class="breadcrumb"
      aria-label="현재 위치"
    >
      <RouterLink to="/">
        홈
      </RouterLink>

      <span aria-hidden="true">
        &gt;
      </span>

      <span aria-current="page">
        게시판
      </span>
    </nav>

    <div class="board-heading">
      <div>
        <h1 class="page-title">
          쇼핑 커뮤니티
        </h1>

        <p class="board-description">
          대전·충청 지역의 쇼핑 장소와 방문 후기를 공유해 보세요.
        </p>
      </div>
    </div>

    <div class="board-toolbar">
      <form
        class="search-form"
        role="search"
        @submit.prevent="handleSearch"
      >
        <label
          for="board-keyword"
          class="visually-hidden"
        >
          게시글 검색
        </label>

        <input
          id="board-keyword"
          v-model="keywordInput"
          type="search"
          class="search-input"
          placeholder="검색어를 입력하세요 (제목+내용)"
          autocomplete="off"
        >

        <button
          type="submit"
          class="button button--primary"
        >
          검색
        </button>

        <button
          v-if="appliedKeyword"
          type="button"
          class="button button--secondary"
          @click="clearSearch"
        >
          초기화
        </button>
      </form>

      <RouterLink
        :to="{ name: 'post-create' }"
        class="button button--primary write-button"
      >
        + 글쓰기
      </RouterLink>
    </div>

    <section
      v-if="locationFilterId"
      class="location-filter-banner"
    >
      <div>
        <span
          class="location-filter-banner__label"
        >
          장소별 후기
        </span>

        <strong>
          {{ locationFilterTitle }}
        </strong>

        <p>
          현재 선택한 쇼핑 장소와 연결된
          커뮤니티 글만 표시하고 있습니다.
        </p>
      </div>

      <div
        class="
          location-filter-banner__actions
        "
      >
        <RouterLink
          :to="{
            name: 'post-create',
            query: {
              location_id:
                locationFilterId,
            },
          }"
          class="button button--primary"
        >
          이 장소 후기 작성
        </RouterLink>

        <button
          type="button"
          class="button button--secondary"
          @click="clearLocationFilter"
        >
          장소 필터 해제
        </button>
      </div>
    </section>

    <div class="board-summary">
      <p>
        총
        <span>{{ totalItems }}</span>개의 게시글
      </p>

      <p v-if="appliedKeyword">
        ‘{{ appliedKeyword }}’ 검색 결과
      </p>
    </div>

    <div
      v-if="isLoading"
      class="board-state"
      aria-live="polite"
    >
      게시글을 불러오는 중입니다.
    </div>

    <div
      v-else-if="loadError"
      class="board-state board-state--error"
    >
      <p>
        {{ loadError }}
      </p>

      <button
        type="button"
        class="button button--primary"
        @click="loadPosts"
      >
        다시 시도
      </button>
    </div>

    <div 
      v-else
      class="board-table-wrapper"
    >
      <table class="board-table">
        <caption class="visually-hidden">
          #SHOP 커뮤니티 게시글 목록
        </caption>

        <colgroup>
          <col class="column-number">
          <col class="column-tag">
          <col>
          <col class="column-date">
          <col class="column-views">
        </colgroup>

        <thead>
          <tr>
            <th scope="col">
              번호
            </th>
            <th scope="col">
              태그
            </th>
            <th scope="col">
              제목
            </th>
            <th scope="col">
              작성일
            </th>
            <th scope="col">
              조회수
            </th>
          </tr>
        </thead>

        <tbody v-if="paginatedPosts.length > 0">
          <PostCard
            v-for="(post, index) in paginatedPosts"
            :key="post.id"
            :post="post"
            :number="getDisplayNumber(index)"
          />
        </tbody>
      </table>

      <div
        v-if="paginatedPosts.length === 0"
        class="empty-state"
      >
        <p class="empty-state__title">
          <template v-if="locationFilterId">
            아직 등록된 장소 후기가 없습니다.
          </template>

          <template v-else>
            검색 결과가 없습니다.
          </template>
        </p>

        <p class="empty-state__description">
          <template v-if="locationFilterId">
            이 장소를 방문한 경험을
            첫 번째 후기로 공유해 보세요.
          </template>

          <template v-else>
            다른 검색어를 입력하거나
            전체 게시글을 확인해 주세요.
          </template>
        </p>

        <RouterLink
          v-if="locationFilterId"
          :to="{
            name: 'post-create',
            query: {
              location_id:
                locationFilterId,
            },
          }"
          class="button button--primary"
        >
          첫 후기 작성
        </RouterLink>

        <button
          v-else
          type="button"
          class="button button--secondary"
          @click="clearSearch"
        >
          전체 게시글 보기
        </button>
      </div>
    </div>

    <nav
      v-if="
        !isLoading &&
        !loadError &&
        totalItems > 0
      "
      class="pagination"
      aria-label="게시글 페이지"
    >
      <button
        type="button"
        class="page-button"
        :disabled="currentPage === 1"
        aria-label="이전 페이지"
        @click="goToPage(currentPage - 1)"
      >
        &lt;
      </button>

      <button
        v-for="page in pageNumbers"
        :key="page"
        type="button"
        class="page-button"
        :class="{
          'page-button--active': page === currentPage,
        }"
        :aria-current="page === currentPage ? 'page' : undefined"
        @click="goToPage(page)"
      >
        {{ page }}
      </button>

      <button
        type="button"
        class="page-button"
        :disabled="currentPage === totalPages"
        aria-label="다음 페이지"
        @click="goToPage(currentPage + 1)"
      >
        &gt;
      </button>
    </nav>
  </section>
</template>

<style scoped>
.location-filter-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  padding: 18px;
  margin-top: 16px;

  border: 1px solid
    var(--color-primary-border);
  border-radius:
    var(--radius-medium);
  background-color:
    #fffafd;
}

.location-filter-banner__label {
  display: block;

  margin-bottom: 5px;

  color:
    var(--color-primary-strong);
  font-size: 12px;
  font-weight: 750;
}

.location-filter-banner strong {
  display: block;

  color: var(--color-text);
  font-size: 17px;
}

.location-filter-banner p {
  margin: 7px 0 0;

  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
}

.location-filter-banner__actions {
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
}

.board-state {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 260px;
  padding: 32px;
  margin-top: 16px;

  border: 1px solid
    var(--color-border);
  border-radius:
    var(--radius-medium);
  background-color: #ffffff;

  color: var(--color-muted);
  text-align: center;
}

.board-state--error {
  flex-direction: column;
  gap: 16px;

  color: var(--color-danger);
}

.board-state--error p {
  margin: 0;
}

@media (max-width: 768px) {
  .location-filter-banner {
    align-items: stretch;
    flex-direction: column;
  }

  .location-filter-banner__actions {
    flex-direction: column;
  }

  .location-filter-banner__actions
    .button {
    width: 100%;
  }
}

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

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;

  margin-bottom: 22px;

  color: var(--color-muted);
  font-size: 14px;
}

.breadcrumb a:hover {
  color: var(--color-primary-strong);
}

.board-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  margin-bottom: 28px;
}

.board-description {
  margin: 10px 0 0;
  color: var(--color-muted);
  line-height: 1.6;
}

.board-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  padding: 18px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-medium);
  background-color: var(--color-primary-soft);
}

.search-form {
  display: flex;
  flex: 1;
  gap: 8px;
}

.search-input {
  flex: 1;

  min-width: 0;
  min-height: 42px;
  padding: 0 14px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-input:focus {
  border-color: var(--color-primary);
}

.write-button {
  flex: 0 0 auto;
}

.board-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;

  min-height: 48px;
  margin-top: 16px;

  color: var(--color-muted);
  font-size: 14px;
}

.board-summary p {
  margin: 0;
}

.board-summary span {
  color: var(--color-primary-strong);
  font-weight: 800;
}

.board-table-wrapper {
  overflow-x: auto;

  border-top: 2px solid var(--color-primary);
  border-bottom: 1px solid var(--color-border);
}

.board-table {
  width: 100%;
  min-width: 720px;

  border-collapse: collapse;
  table-layout: fixed;
}

.board-table th {
  padding: 15px 12px;

  color: #4b5563;
  background-color: #fafafa;

  font-size: 14px;
  font-weight: 700;
  text-align: center;
}

.board-table th:nth-child(3) {
  text-align: left;
}

.column-number {
  width: 76px;
}

.column-tag {
  width: 100px;
}

.column-date {
  width: 110px;
}

.column-views {
  width: 90px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;

  padding: 72px 20px;

  text-align: center;
}

.empty-state__title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 750;
}

.empty-state__description {
  margin: 0 0 22px;
  color: var(--color-muted);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  margin-top: 32px;
}

.page-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-width: 38px;
  height: 38px;
  padding: 0 10px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;
}

.page-button:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary-strong);
}

.page-button--active {
  border-color: var(--color-primary-strong);
  color: #ffffff;
  background-color: var(--color-primary-strong);
}

.page-button:disabled {
  color: #c5c8ce;
  background-color: #f5f5f5;
}

@media (max-width: 768px) {
  .board-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .search-form {
    flex-wrap: wrap;
  }

  .search-input {
    flex-basis: 100%;
  }

  .write-button {
    width: 100%;
  }

  .board-summary {
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
  }
}
</style>