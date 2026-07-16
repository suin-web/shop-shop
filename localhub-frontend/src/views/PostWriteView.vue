<script setup>
import {
  computed,
  reactive,
  ref,
  watch,
} from 'vue'
import {
  RouterLink,
  useRoute,
  useRouter,
} from 'vue-router'

import {
  createPost,
  getLocations,
  getPost,
  updatePost,
} from '../services/api'

import {
  consumePostEditSession,
} from '../stores/postEditSession'

import {
  showFlash,
} from '../stores/flashMessage'

const route = useRoute()
const router = useRouter()

const titleInput = ref(null)
const contentInput = ref(null)
const passwordInput = ref(null)

const locations = ref([])

const isPageLoading = ref(false)
const isSubmitting = ref(false)

const pageLoadError = ref('')
const locationsError = ref('')
const formError = ref('')

const form = reactive({
  locationId: '',
  title: '',
  content: '',
  password: '',
})

const errors = reactive({
  title: '',
  content: '',
  password: '',
})

const isEditMode = computed(() => {
  return route.name === 'post-edit'
})

const pageTitle = computed(() => {
  return isEditMode.value
    ? '게시글 수정'
    : '게시글 작성'
})

const submitButtonText = computed(() => {
  if (isSubmitting.value) {
    return isEditMode.value
      ? '수정 중...'
      : '등록 중...'
  }

  return isEditMode.value
    ? '수정'
    : '등록'
})

const titleLength = computed(() => {
  return form.title.length
})

const contentLength = computed(() => {
  return form.content.length
})

const selectedLocation = computed(() => {
  if (!form.locationId) {
    return null
  }

  return (
    locations.value.find(
      (location) =>
        location.id === Number(form.locationId),
    ) ?? null
  )
})

function applyCreateLocationFromQuery() {
  if (isEditMode.value) {
    return
  }

  const queryLocationId =
    Number(
      route.query.location_id,
    )

  if (
    !Number.isInteger(
      queryLocationId,
    ) ||
    queryLocationId <= 0
  ) {
    return
  }

  const locationExists =
    locations.value.some(
      (location) =>
        Number(location.id) ===
        queryLocationId,
    )

  if (!locationExists) {
    return
  }

  form.locationId =
    String(queryLocationId)
}

function createEmptyForm() {
  return {
    locationId: '',
    title: '',
    content: '',
    password: '',
  }
}

function resetForm() {
  Object.assign(
    form,
    createEmptyForm(),
  )
}

function clearValidationMessages() {
  errors.title = ''
  errors.content = ''
  errors.password = ''
  formError.value = ''
}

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

async function loadLocations() {
  locationsError.value = ''

  try {
    const response = await getLocations()

    locations.value = Array.isArray(response.data)
      ? response.data
      : []
  } catch (error) {
    locations.value = []

    locationsError.value =
      '쇼핑 장소 목록을 불러오지 못했습니다. 장소를 선택하지 않고 일반 게시글을 작성할 수 있습니다.'
  }
}

function addLocationIfMissing(
  location,
  fallbackTag,
) {
  if (!location) {
    return
  }

  const alreadyExists = locations.value.some(
    (item) => item.id === location.id,
  )

  if (alreadyExists) {
    return
  }

  locations.value.unshift({
    ...location,
    category_name:
      location.category_name ||
      fallbackTag ||
      '기타',
  })
}

function fillFormFromPost(
  postData,
  password = '',
) {
  addLocationIfMissing(
    postData.location,
    postData.tag,
  )

  form.locationId = postData.location
    ? String(postData.location.id)
    : ''

  form.title = postData.title ?? ''
  form.content = postData.content ?? ''
  form.password = password
}

async function initializeForm() {
  resetForm()
  clearValidationMessages()

  pageLoadError.value = ''
  isPageLoading.value = true

  try {
    await loadLocations()

    if (!isEditMode.value) {
      applyCreateLocationFromQuery()
      return
    }

    const editPostId = Number(route.params.id)

    if (
      !Number.isInteger(editPostId) ||
      editPostId <= 0
    ) {
      throw new Error(
        '올바르지 않은 게시글 번호입니다.',
      )
    }

    const editSession =
      consumePostEditSession(editPostId)

    if (editSession?.post) {
      fillFormFromPost(
        editSession.post,
        editSession.password,
      )

      return
    }

    // 수정 URL로 직접 접근하거나 새로고침한 경우
    // 상세 API를 호출해 제목과 내용을 불러온다.
    const response = await getPost(editPostId)

    fillFormFromPost(
      response.data,
      '',
    )
  } catch (error) {
    pageLoadError.value = getApiErrorMessage(
      error,
      error?.message ||
        '게시글 정보를 불러오지 못했습니다.',
    )
  } finally {
    isPageLoading.value = false
  }
}

watch(
  [
    () => route.name,
    () => route.params.id,
    () => route.query.location_id,
  ],
  initializeForm,
  {
    immediate: true,
  },
)

function clearFieldError(fieldName) {
  errors[fieldName] = ''
  formError.value = ''
}

function handlePasswordInput() {
  form.password = form.password
    .replace(/\D/g, '')
    .slice(0, 8)

  clearFieldError('password')
}

function validateForm() {
  clearValidationMessages()

  const trimmedTitle = form.title.trim()
  const trimmedContent = form.content.trim()
  const trimmedPassword = form.password.trim()

  if (!trimmedTitle) {
    errors.title = '제목을 입력해 주세요.'
  } else if (trimmedTitle.length > 50) {
    errors.title =
      '제목은 50자 이하로 입력해 주세요.'
  }

  if (!trimmedContent) {
    errors.content = '내용을 입력해 주세요.'
  }

  if (!trimmedPassword) {
    errors.password =
      '수정·삭제용 비밀번호를 입력해 주세요.'
  } else if (!/^\d{4,8}$/.test(trimmedPassword)) {
    errors.password =
      '비밀번호는 숫자 4~8자리로 입력해 주세요.'
  }

  return (
    !errors.title &&
    !errors.content &&
    !errors.password
  )
}

function focusFirstInvalidField() {
  if (errors.title) {
    titleInput.value?.focus()
    return
  }

  if (errors.content) {
    contentInput.value?.focus()
    return
  }

  if (errors.password) {
    passwordInput.value?.focus()
  }
}

function buildPayload() {
  return {
    title: form.title.trim(),
    content: form.content.trim(),

    // 비밀번호는 사용자 입력값 그대로 서버에 전달한다.
    password: form.password,

    location_id: form.locationId
      ? Number(form.locationId)
      : null,
  }
}

async function handleSubmit() {
  if (
    isSubmitting.value ||
    isPageLoading.value
  ) {
    return
  }

  if (!validateForm()) {
    focusFirstInvalidField()
    return
  }

  isSubmitting.value = true
  formError.value = ''

  try {
    const payload = buildPayload()

    if (isEditMode.value) {
      const editPostId = Number(route.params.id)

      await updatePost(
        editPostId,
        payload,
      )

      showFlash(
        '게시글이 수정되었습니다.',
      )

      await router.replace({
        name: 'post-detail',
        params: {
          id: editPostId,
        },
      })

      return
    }

    const response = await createPost(payload)
    const createdPostId = Number(
      response.data?.id,
    )

    if (
      !Number.isInteger(createdPostId) ||
      createdPostId <= 0
    ) {
      throw new Error(
        '생성된 게시글 번호를 확인할 수 없습니다.',
      )
    }

    showFlash(
      '게시글이 등록되었습니다.',
    )

    await router.replace({
      name: 'post-detail',
      params: {
        id: createdPostId,
      },
    })
  } catch (error) {
    if (error?.response?.status === 403) {
      errors.password =
        '비밀번호가 일치하지 않습니다.'

      passwordInput.value?.focus()
    } else if (
      error?.response?.status === 404
    ) {
      formError.value =
        '수정할 게시글을 찾을 수 없습니다.'
    } else {
      formError.value = getApiErrorMessage(
        error,
        isEditMode.value
          ? '게시글을 수정하지 못했습니다.'
          : '게시글을 등록하지 못했습니다.',
      )
    }
  } finally {
    isSubmitting.value = false
  }
}

function handleCancel() {
  if (isEditMode.value) {
    router.push({
      name: 'post-detail',
      params: {
        id: route.params.id,
      },
    })

    return
  }

  router.push({
    name: 'board',
  })
}
</script>

<template>
  <section class="page write-page">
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
        {{ pageTitle }}
      </span>
    </nav>

    <header class="write-header">
      <div>
        <h1 class="page-title">
          {{ pageTitle }}
        </h1>

        <p class="write-description">
          대전·충청 지역의 쇼핑 장소와 방문 경험을 공유해 주세요.
        </p>
      </div>
    </header>

    <div
      v-if="isPageLoading"
      class="write-state"
      aria-live="polite"
    >
      게시글 정보를 불러오는 중입니다.
    </div>

    <div
      v-else-if="pageLoadError"
      class="write-state write-state--error"
    >
      <p>
        {{ pageLoadError }}
      </p>

      <div class="write-state__actions">
        <button
          type="button"
          class="button button--primary"
          @click="initializeForm"
        >
          다시 시도
        </button>

        <button
          type="button"
          class="button button--secondary"
          @click="handleCancel"
        >
          돌아가기
        </button>
      </div>
    </div>

    <form
      v-else
      class="post-form"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <div class="form-section">
        <div class="form-field">
          <div class="field-heading">
            <label for="post-location">
              관련 장소
            </label>

            <span class="optional-text">
              선택
            </span>
          </div>

          <select
            id="post-location"
            v-model="form.locationId"
            name="locationId"
            class="form-control form-select"
            @change="submitMessage = ''"
          >
            <option value="">
              관련 장소 없음
            </option>

            <option
              v-for="location in locations"
              :key="location.id"
              :value="String(location.id)"
            >
              {{ location.title }}
              · {{ location.dong || '지역 정보 없음' }}
              · {{ location.category_name || '기타' }}
            </option>
          </select>

          <p
            v-if="locationsError"
            class="field-error"
          >
            {{ locationsError }}
          </p>

          <p
            v-else
            class="field-help"
          >
            게시글과 관련된 쇼핑 장소가 있을 때만 선택해 주세요.
          </p>

          <article
            v-if="selectedLocation"
            class="selected-location"
          >
            <div class="selected-location__top">
              <span class="location-tag">
                {{ selectedLocation.category_name || '기타' }}
              </span>

              <strong>
                {{ selectedLocation.title }}
              </strong>
            </div>

            <p>
              {{ selectedLocation.address || '주소 정보가 없습니다.' }}
            </p>

            <p v-if="selectedLocation.tel">
              연락처: {{ selectedLocation.tel }}
            </p>
          </article>
        </div>

        <div class="form-field">
          <div class="field-heading">
            <label for="post-title">
              제목
              <span
                class="required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <span
              class="character-count"
              :class="{
                'character-count--limit':
                  titleLength >= 45,
              }"
            >
              {{ titleLength }}/50
            </span>
          </div>

          <input
            id="post-title"
            ref="titleInput"
            v-model="form.title"
            type="text"
            name="title"
            class="form-control"
            :class="{
              'form-control--error': errors.title,
            }"
            placeholder="게시글 제목을 입력하세요."
            maxlength="50"
            autocomplete="off"
            :aria-invalid="Boolean(errors.title)"
            :aria-describedby="
              errors.title
                ? 'title-error'
                : 'title-help'
            "
            @input="clearFieldError('title')"
          >

          <p
            v-if="errors.title"
            id="title-error"
            class="field-error"
          >
            {{ errors.title }}
          </p>

          <p
            v-else
            id="title-help"
            class="field-help"
          >
            방문 후기나 질문의 핵심이 드러나는 제목을 입력해 주세요.
          </p>
        </div>

        <div class="form-field">
          <div class="field-heading">
            <label for="post-content">
              내용
              <span
                class="required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <span class="character-count">
              {{ contentLength }}자
            </span>
          </div>

          <textarea
            id="post-content"
            ref="contentInput"
            v-model="form.content"
            name="content"
            class="form-control form-textarea"
            :class="{
              'form-control--error': errors.content,
            }"
            rows="12"
            placeholder="쇼핑 장소의 분위기, 상품 종류, 방문 시간대, 이용 팁 등을 자유롭게 작성해 주세요."
            :aria-invalid="Boolean(errors.content)"
            :aria-describedby="
              errors.content
                ? 'content-error'
                : 'content-help'
            "
            @input="clearFieldError('content')"
          />

          <p
            v-if="errors.content"
            id="content-error"
            class="field-error"
          >
            {{ errors.content }}
          </p>

          <p
            v-else
            id="content-help"
            class="field-help"
          >
            게시글에는 이미지가 첨부되지 않습니다.
          </p>
        </div>

        <div class="form-field">
          <div class="field-heading">
            <label for="post-password">
              비밀번호
              <span
                class="required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </label>
          </div>

          <input
            id="post-password"
            ref="passwordInput"
            v-model="form.password"
            type="password"
            name="password"
            class="form-control password-input"
            :class="{
              'form-control--error': errors.password,
            }"
            placeholder="숫자 4~8자리 비밀번호"
            minlength="4"
            maxlength="8"
            inputmode="numeric"
            pattern="[0-9]{4,8}"
            :autocomplete="
              isEditMode
                ? 'current-password'
                : 'new-password'
            "
            :aria-invalid="Boolean(errors.password)"
            :aria-describedby="
              errors.password
                ? 'password-error'
                : 'password-help'
            "
            @input="handlePasswordInput"
          >

          <p
            v-if="errors.password"
            id="password-error"
            class="field-error"
          >
            {{ errors.password }}
          </p>

          <p
            v-else
            id="password-help"
            class="field-help password-help"
          >
            <template v-if="isEditMode">
              게시글 작성 시 사용한 숫자 4~8자리 비밀번호를 입력해 주세요.
            </template>

            <template v-else>
              숫자 4~8자리 비밀번호를 입력해 주세요. 수정과 삭제에 사용됩니다.
            </template>
          </p>

        </div>
      </div>

      <p
        v-if="formError"
        class="form-message form-message--error"
        role="alert"
      >
        {{ formError }}
      </p>

      <div class="form-actions">
        <button
          type="button"
          class="button button--secondary action-button"
          :disabled="isSubmitting"
          @click="handleCancel"
        >
          취소
        </button>

        <button
          type="submit"
          class="button button--primary action-button"
          :disabled="isSubmitting"
        >
          {{ submitButtonText }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.write-page {
  max-width: 920px;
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

.write-header {
  margin-bottom: 28px;
}

.write-description {
  margin: 10px 0 0;

  color: var(--color-muted);
  line-height: 1.6;
}

.post-form {
  overflow: hidden;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;
  box-shadow: var(--shadow-small);
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 30px;

  padding: 32px;
}

.form-field {
  display: flex;
  flex-direction: column;
}

.field-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 10px;
}

.field-heading label {
  color: var(--color-text);
  font-size: 15px;
  font-weight: 750;
}

.required-mark {
  color: var(--color-primary-strong);
}

.optional-text,
.character-count {
  color: var(--color-muted);
  font-size: 13px;
}

.character-count--limit {
  color: var(--color-primary-strong);
  font-weight: 700;
}

.form-control {
  width: 100%;
  min-height: 46px;
  padding: 11px 14px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;

  line-height: 1.5;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.form-control::placeholder {
  color: #a0a5ad;
}

.form-control:hover {
  border-color: #b8bdc6;
}

.form-control:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
  outline: none;
}

.form-control--error {
  border-color: var(--color-danger);
}

.form-control--error:focus {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 3px rgb(214 69 69 / 10%);
}

.form-select {
  cursor: pointer;
}

.form-textarea {
  min-height: 240px;
  resize: vertical;
}

.password-input {
  max-width: 420px;
}

.field-help,
.field-error {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.5;
}

.field-help {
  color: var(--color-muted);
}

.field-error {
  color: var(--color-danger);
  font-weight: 600;
}

.selected-location {
  padding: 16px;
  margin-top: 14px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-medium);
  background-color: var(--color-primary-soft);
}

.selected-location__top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.selected-location p {
  margin: 8px 0 0;

  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.5;
}

.location-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-height: 26px;
  padding: 0 9px;

  border: 1px solid var(--color-primary-border);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: #ffffff;

  font-size: 12px;
  font-weight: 750;
}


.form-message {
  margin: 0 32px 24px;
  padding: 13px 15px;

  border-radius: var(--radius-small);

  font-size: 14px;
  line-height: 1.5;
}

.form-message--error {
  border: 1px solid rgb(214 69 69 / 25%);
  color: var(--color-danger);
  background-color: rgb(214 69 69 / 7%);
}

.form-message--success {
  border: 1px solid var(--color-primary-border);
  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  padding: 20px 32px;

  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface);
}

.action-button {
  min-width: 96px;
}

.write-state {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 260px;
  padding: 32px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;

  color: var(--color-muted);
  text-align: center;
}

.write-state--error {
  flex-direction: column;
  gap: 18px;

  border-color: rgb(214 69 69 / 24%);
  color: var(--color-danger);
}

.write-state--error p {
  margin: 0;
}

.write-state__actions {
  display: flex;
  gap: 9px;
}

@media (max-width: 768px) {
  .form-section {
    gap: 26px;
    padding: 24px 18px;
  }

  .form-textarea {
    min-height: 220px;
  }

  .password-input {
    max-width: none;
  }

  .selected-location__top {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .form-message {
    margin-right: 18px;
    margin-left: 18px;
  }

  .form-actions {
    padding: 18px;
  }

  .action-button {
    flex: 1;
  }

  .write-state__actions {
    flex-direction: column;
    width: 100%;
  }
}
</style>