<script setup>
import {
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '비밀번호 확인',
  },
  description: {
    type: String,
    default: '게시글 작성 시 입력한 비밀번호를 입력해 주세요.',
  },
  confirmText: {
    type: String,
    default: '확인',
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
  'confirm',
  'cancel',
  'change',
])

const passwordInput = ref(null)
const password = ref('')
const localError = ref('')

let previousBodyOverflow = ''

function lockPageScroll() {
  if (typeof document === 'undefined') {
    return
  }

  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
}

function restorePageScroll() {
  if (typeof document === 'undefined') {
    return
  }

  document.body.style.overflow = previousBodyOverflow
}

function handleWindowKeydown(event) {
  if (
    event.key === 'Escape' &&
    props.open &&
    !props.loading
  ) {
    requestCancel()
  }
}

function addWindowEvent() {
  if (typeof window === 'undefined') {
    return
  }

  window.addEventListener(
    'keydown',
    handleWindowKeydown,
  )
}

function removeWindowEvent() {
  if (typeof window === 'undefined') {
    return
  }

  window.removeEventListener(
    'keydown',
    handleWindowKeydown,
  )
}

watch(
  () => props.open,
  async (isOpen) => {
    password.value = ''
    localError.value = ''

    if (isOpen) {
      lockPageScroll()
      addWindowEvent()

      await nextTick()
      passwordInput.value?.focus()

      return
    }

    restorePageScroll()
    removeWindowEvent()
  },
  {
    immediate: true,
  },
)

onBeforeUnmount(() => {
  restorePageScroll()
  removeWindowEvent()
})

function handleInput() {
  password.value = password.value
    .replace(/\D/g, '')
    .slice(0, 8)

  localError.value = ''
  emit('change')
}

function handleSubmit() {
  if (props.loading) {
    return
  }

  if (!password.value) {
    localError.value = '비밀번호를 입력해 주세요.'
    passwordInput.value?.focus()
    return
  }

  if (!/^\d{4,8}$/.test(password.value)) {
    localError.value =
      '비밀번호는 숫자 4~8자리로 입력해 주세요.'
    passwordInput.value?.focus()
    return
  }

  emit('confirm', password.value)
}

function requestCancel() {
  if (props.loading) {
    return
  }

  emit('cancel')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-overlay"
      @click.self="requestCancel"
    >
      <section
        class="password-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-modal-title"
        aria-describedby="password-modal-description"
      >
        <header class="modal-header">
          <h2
            id="password-modal-title"
            class="modal-title"
          >
            {{ title }}
          </h2>

          <button
            type="button"
            class="modal-close-button"
            aria-label="모달 닫기"
            :disabled="loading"
            @click="requestCancel"
          >
            ×
          </button>
        </header>

        <form
          class="modal-form"
          @submit.prevent="handleSubmit"
        >
          <p
            id="password-modal-description"
            class="modal-description"
          >
            {{ description }}
          </p>

          <label
            for="modal-password"
            class="modal-label"
          >
            비밀번호
          </label>

          <input
            id="modal-password"
            ref="passwordInput"
            v-model="password"
            type="password"
            class="modal-input"
            placeholder="숫자 4~8자리 비밀번호"
            autocomplete="current-password"
            minlength="4"
            maxlength="8"
            inputmode="numeric"
            pattern="[0-9]{4,8}"
            :disabled="loading"
            :aria-invalid="
              Boolean(localError || errorMessage)
            "
            @input="handleInput"
          >

          <p
            v-if="localError || errorMessage"
            class="modal-error"
            role="alert"
          >
            {{ localError || errorMessage }}
          </p>

          <div class="modal-actions">
            <button
              type="button"
              class="button button--secondary modal-button"
              :disabled="loading"
              @click="requestCancel"
            >
              취소
            </button>

            <button
              type="submit"
              class="button button--primary modal-button"
              :disabled="loading"
            >
              {{
                loading
                  ? '확인 중...'
                  : confirmText
              }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  z-index: 1000;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background-color: rgb(17 24 39 / 56%);
}

.password-modal {
  width: min(100%, 440px);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;
  box-shadow: var(--shadow-medium);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 20px 22px;

  border-bottom: 1px solid var(--color-border);
}

.modal-title {
  margin: 0;

  color: var(--color-text);
  font-size: 19px;
  letter-spacing: -0.4px;
}

.modal-close-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 34px;
  height: 34px;
  padding: 0;

  border: 0;
  border-radius: 50%;

  color: var(--color-muted);
  background-color: transparent;

  font-size: 25px;
  line-height: 1;
}

.modal-close-button:hover:not(:disabled) {
  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);
}

.modal-form {
  padding: 22px;
}

.modal-description {
  margin: 0 0 20px;

  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.6;
}

.modal-label {
  display: block;

  margin-bottom: 8px;

  color: var(--color-text);
  font-size: 14px;
  font-weight: 700;
}

.modal-input {
  width: 100%;
  min-height: 46px;
  padding: 10px 13px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;
}

.modal-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
  outline: none;
}

.modal-input[aria-invalid="true"] {
  border-color: var(--color-danger);
}

.modal-error {
  margin: 9px 0 0;

  color: var(--color-danger);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;

  margin-top: 24px;
}

.modal-button {
  min-width: 88px;
}

@media (max-width: 480px) {
  .modal-overlay {
    align-items: flex-end;
    padding: 0;
  }

  .password-modal {
    width: 100%;

    border-right: 0;
    border-bottom: 0;
    border-left: 0;
    border-radius:
      var(--radius-large)
      var(--radius-large)
      0
      0;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-button {
    width: 100%;
  }
}
</style>