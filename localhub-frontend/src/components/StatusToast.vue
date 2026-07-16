<script setup>
import {
  computed,
  onBeforeUnmount,
  watch,
} from 'vue'

import {
  useFlashMessage,
} from '../stores/flashMessage'

const {
  flash,
  clearFlash,
} = useFlashMessage()

let closeTimer = null

const toastRole = computed(() => {
  return flash.value?.type === 'error'
    ? 'alert'
    : 'status'
})

watch(
  () => flash.value?.id,
  (flashId) => {
    window.clearTimeout(closeTimer)

    if (!flashId) {
      return
    }

    closeTimer = window.setTimeout(
      () => {
        clearFlash(flashId)
      },
      3500,
    )
  },
  {
    immediate: true,
  },
)

onBeforeUnmount(() => {
  window.clearTimeout(closeTimer)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="flash"
        class="status-toast"
        :class="[
          `status-toast--${flash.type}`,
        ]"
        :role="toastRole"
        aria-live="polite"
      >
        <span
          class="status-toast__icon"
          aria-hidden="true"
        >
          {{
            flash.type === 'error'
              ? '!'
              : '✓'
          }}
        </span>

        <p>
          {{ flash.message }}
        </p>

        <button
          type="button"
          class="status-toast__close"
          aria-label="알림 닫기"
          @click="clearFlash(flash.id)"
        >
          ×
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.status-toast {
  position: fixed;
  z-index: 2000;
  top: 96px;
  right: 24px;

  display: grid;
  grid-template-columns:
    auto 1fr auto;
  align-items: center;
  gap: 10px;

  width: min(
    calc(100% - 32px),
    390px
  );
  padding: 14px 15px;

  border: 1px solid
    var(--color-primary-border);
  border-radius:
    var(--radius-medium);
  background-color: #ffffff;
  box-shadow:
    var(--shadow-medium);
}

.status-toast--success {
  color:
    var(--color-primary-strong);
}

.status-toast--error {
  border-color:
    rgb(214 69 69 / 30%);
  color:
    var(--color-danger);
}

.status-toast__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 27px;
  height: 27px;

  border-radius: 50%;
  color: #ffffff;
  background-color:
    var(--color-primary);

  font-size: 14px;
  font-weight: 800;
}

.status-toast--error
  .status-toast__icon {
  background-color:
    var(--color-danger);
}

.status-toast p {
  margin: 0;

  color: var(--color-text);
  font-size: 14px;
  font-weight: 650;
  line-height: 1.5;
}

.status-toast__close {
  width: 30px;
  height: 30px;
  padding: 0;

  border: 0;
  border-radius: 50%;

  color: var(--color-muted);
  background-color: transparent;

  font-size: 21px;
}

.status-toast__close:hover {
  color:
    var(--color-primary-strong);
  background-color:
    var(--color-primary-soft);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform:
    translateY(-10px);
}

@media (max-width: 600px) {
  .status-toast {
    top: 78px;
    right: 16px;
    left: 16px;

    width: auto;
  }
}
</style>