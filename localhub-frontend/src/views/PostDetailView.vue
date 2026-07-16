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

import PasswordModal from '../components/PasswordModal.vue'

import {
  deletePost,
  getPost,
  verifyPostPassword,
} from '../services/api'

import { setPostEditSession } from '../stores/postEditSession'
import { formatDateTime } from '../utils/date'

import {
  showFlash,
} from '../stores/flashMessage'

const route = useRoute()
const router = useRouter()

const post = ref(null)

const isLoading = ref(false)
const loadError = ref('')

const passwordModalOpen = ref(false)
const passwordAction = ref('edit')
const actionLoading = ref(false)
const actionError = ref('')

const postId = computed(() => {
  return Number(route.params.id)
})

const modalTitle = computed(() => {
  return passwordAction.value === 'delete'
    ? '게시글 삭제'
    : '비밀번호 확인'
})

const modalDescription = computed(() => {
  if (passwordAction.value === 'delete') {
    return '삭제한 게시글은 복구할 수 없습니다. 계속하려면 게시글 비밀번호를 입력해 주세요.'
  }

  return '게시글을 수정하려면 작성 시 입력한 비밀번호를 입력해 주세요.'
})

const modalConfirmText = computed(() => {
  return passwordAction.value === 'delete'
    ? '삭제'
    : '확인'
})

function getApiErrorMessage(
  error,
  fallbackMessage,
) {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg)
      .filter(Boolean)
      .join(' ')
  }

  return fallbackMessage
}

async function loadPost() {
  if (
    !Number.isInteger(postId.value) ||
    postId.value <= 0
  ) {
    post.value = null
    loadError.value = '올바르지 않은 게시글 번호입니다.'
    return
  }

  isLoading.value = true
  loadError.value = ''
  post.value = null

  try {
    const response = await getPost(postId.value)
    post.value = response.data
  } catch (error) {
    if (error?.response?.status === 404) {
      loadError.value =
        '게시글을 찾을 수 없습니다.'
    } else {
      loadError.value = getApiErrorMessage(
        error,
        '게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
    }
  } finally {
    isLoading.value = false
  }
}

watch(
  () => route.params.id,
  loadPost,
  {
    immediate: true,
  },
)

function openPasswordModal(action) {
  passwordAction.value = action
  actionError.value = ''
  passwordModalOpen.value = true
}

function closePasswordModal() {
  if (actionLoading.value) {
    return
  }

  passwordModalOpen.value = false
  actionError.value = ''
}

async function handlePasswordConfirm(password) {
  if (!post.value) {
    return
  }

  actionLoading.value = true
  actionError.value = ''

  try {
    if (passwordAction.value === 'edit') {
      await verifyPostPassword(
        post.value.id,
        password,
      )

      setPostEditSession({
        postId: post.value.id,
        password,
        post: post.value,
      })

      passwordModalOpen.value = false

      await router.push({
        name: 'post-edit',
        params: {
          id: post.value.id,
        },
      })

      return
    }

    await deletePost(
      post.value.id,
      password,
    )

    passwordModalOpen.value = false

    showFlash(
      '게시글이 삭제되었습니다.',
    )

    await router.replace({
      name: 'board',
    })
  } catch (error) {
    if (error?.response?.status === 403) {
      actionError.value =
        '비밀번호가 일치하지 않습니다.'
    } else if (error?.response?.status === 404) {
      actionError.value =
        '게시글을 찾을 수 없습니다.'
    } else {
      actionError.value = getApiErrorMessage(
        error,
        passwordAction.value === 'delete'
          ? '게시글을 삭제하지 못했습니다.'
          : '비밀번호를 확인하지 못했습니다.',
      )
    }
  } finally {
    actionLoading.value = false
  }
}
</script>

<template>
  <section class="page detail-page">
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

      <RouterLink to="/board">
        게시판
      </RouterLink>

      <span aria-hidden="true">
        &gt;
      </span>

      <span aria-current="page">
        게시글 상세
      </span>
    </nav>

    <div
      v-if="isLoading"
      class="page-state"
      aria-live="polite"
    >
      <p class="page-state__title">
        게시글을 불러오는 중입니다.
      </p>
    </div>

    <div
      v-else-if="loadError"
      class="page-state page-state--error"
    >
      <p class="page-state__title">
        {{ loadError }}
      </p>

      <div class="page-state__actions">
        <button
          type="button"
          class="button button--primary"
          @click="loadPost"
        >
          다시 시도
        </button>

        <RouterLink
          to="/board"
          class="button button--secondary"
        >
          게시판으로
        </RouterLink>
      </div>
    </div>

    <article
      v-else-if="post"
      class="post-detail"
    >
      <header class="post-detail__header">
        <div class="post-detail__title-row">
          <span class="post-tag">
            {{ post.tag || '기타' }}
          </span>

          <h1 class="post-title">
            {{ post.title }}
          </h1>
        </div>

        <dl class="post-meta">
          <div class="post-meta__item">
            <dt>작성일</dt>
            <dd>
              {{ formatDateTime(post.created_at) }}
            </dd>
          </div>

          <div class="post-meta__divider" />

          <div class="post-meta__item">
            <dt>조회수</dt>
            <dd>
              {{ post.views }}
            </dd>
          </div>
        </dl>
      </header>

      <section
        v-if="post.location"
        class="location-section"
        aria-labelledby="related-location-title"
      >
        <div class="location-section__heading">
          <h2 id="related-location-title">
            관련 쇼핑 장소
          </h2>

          <span class="location-category">
            {{
              post.location.category_name ||
              post.tag ||
              '기타'
            }}
          </span>
        </div>

        <div class="location-card">
          <div>
            <h3>
              {{ post.location.title }}
            </h3>

            <p>
              {{
                post.location.address ||
                '주소 정보가 없습니다.'
              }}
            </p>

            <p v-if="post.location.dong">
              지역: {{ post.location.dong }}
            </p>
          </div>

          <RouterLink
            :to="{
              name: 'home',
              query: {
                location_id: post.location.id,
              },
              hash: '#shop-explorer',
            }"
            class="button button--secondary location-button"
          >
            지도에서 보기
          </RouterLink>
        </div>
      </section>

      <section
        class="post-content"
        aria-label="게시글 내용"
      >
        {{ post.content }}
      </section>

      <footer class="detail-actions">
        <RouterLink
          to="/board"
          class="button button--secondary detail-button"
        >
          목록
        </RouterLink>

        <div class="detail-actions__right">
          <button
            type="button"
            class="button button--secondary detail-button"
            @click="openPasswordModal('edit')"
          >
            수정
          </button>

          <button
            type="button"
            class="button detail-button delete-button"
            @click="openPasswordModal('delete')"
          >
            삭제
          </button>
        </div>
      </footer>
    </article>

    <PasswordModal
      :open="passwordModalOpen"
      :title="modalTitle"
      :description="modalDescription"
      :confirm-text="modalConfirmText"
      :loading="actionLoading"
      :error-message="actionError"
      @confirm="handlePasswordConfirm"
      @cancel="closePasswordModal"
      @change="actionError = ''"
    />
  </section>
</template>

<style scoped>
.detail-page {
  max-width: 980px;
  margin: 0 auto;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;

  margin-bottom: 22px;

  color: var(--color-muted);
  font-size: 14px;
}

.breadcrumb a:hover {
  color: var(--color-primary-strong);
}

.page-notice {
  padding: 13px 16px;
  margin: 0 0 18px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-small);

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 14px;
  font-weight: 650;
}

.page-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  min-height: 320px;
  padding: 40px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;

  text-align: center;
}

.page-state--error {
  border-color: rgb(214 69 69 / 22%);
}

.page-state__title {
  margin: 0;

  color: var(--color-muted);
  font-size: 17px;
  line-height: 1.6;
}

.page-state__actions {
  display: flex;
  gap: 9px;

  margin-top: 22px;
}

.post-detail {
  overflow: hidden;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;
  box-shadow: var(--shadow-small);
}

.post-detail__header {
  padding: 30px 32px 24px;

  border-top: 4px solid var(--color-primary);
  border-bottom: 1px solid var(--color-border);
}

.post-detail__title-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.post-tag,
.location-category {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  flex: 0 0 auto;

  min-height: 28px;
  padding: 0 10px;

  border: 1px solid var(--color-primary-border);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 13px;
  font-weight: 750;
}

.post-title {
  margin: -2px 0 0;

  color: var(--color-text);
  font-size: 27px;
  line-height: 1.4;
  letter-spacing: -0.7px;
  word-break: keep-all;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 12px;

  margin: 20px 0 0;
}

.post-meta__item {
  display: flex;
  align-items: center;
  gap: 6px;

  color: var(--color-muted);
  font-size: 13px;
}

.post-meta__item dt,
.post-meta__item dd {
  margin: 0;
}

.post-meta__item dt {
  font-weight: 700;
}

.post-meta__divider {
  width: 1px;
  height: 13px;

  background-color: var(--color-border);
}

.location-section {
  padding: 24px 32px;

  border-bottom: 1px solid var(--color-border);
  background-color: #fffafd;
}

.location-section__heading {
  display: flex;
  align-items: center;
  gap: 10px;

  margin-bottom: 13px;
}

.location-section__heading h2 {
  margin: 0;

  font-size: 16px;
  letter-spacing: -0.3px;
}

.location-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;

  padding: 18px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-medium);
  background-color: #ffffff;
}

.location-card h3 {
  margin: 0 0 7px;

  color: var(--color-text);
  font-size: 17px;
}

.location-card p {
  margin: 4px 0;

  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.5;
}

.location-button {
  flex: 0 0 auto;
}

.post-content {
  min-height: 260px;
  padding: 34px 32px;

  color: var(--color-text);
  font-size: 16px;
  line-height: 1.9;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.detail-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 20px 32px;

  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface);
}

.detail-actions__right {
  display: flex;
  gap: 9px;
}

.detail-button {
  min-width: 82px;
}

.delete-button {
  border: 1px solid rgb(214 69 69 / 45%);
  color: var(--color-danger);
  background-color: #ffffff;
}

.delete-button:hover {
  color: #ffffff;
  background-color: var(--color-danger);
}

@media (max-width: 768px) {
  .post-detail__header,
  .location-section,
  .post-content,
  .detail-actions {
    padding-right: 20px;
    padding-left: 20px;
  }

  .post-detail__title-row {
    flex-direction: column;
  }

  .post-title {
    font-size: 23px;
  }

  .location-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .location-button {
    width: 100%;
  }

  .detail-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .detail-actions__right {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .detail-button {
    width: 100%;
  }

  .page-state__actions {
    flex-direction: column;
    width: 100%;
  }
}
</style>