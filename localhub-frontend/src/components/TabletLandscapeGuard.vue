<script setup>
import {
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'

const isVisible = ref(false)

let mediaQuery = null

function isTouchDevice() {
  if (typeof navigator === 'undefined') {
    return false
  }

  return navigator.maxTouchPoints > 0
}

function syncOrientationGuard() {
  if (!mediaQuery) {
    return
  }

  isVisible.value =
    isTouchDevice() && mediaQuery.matches

  if (typeof document !== 'undefined') {
    document.body.classList.toggle(
      'tablet-portrait-locked',
      isVisible.value,
    )
  }
}

onMounted(() => {
  mediaQuery = window.matchMedia(
    '(min-width: 600px) and (max-width: 1024px) and (orientation: portrait)',
  )

  syncOrientationGuard()

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener(
      'change',
      syncOrientationGuard,
    )
  } else {
    mediaQuery.addListener(
      syncOrientationGuard,
    )
  }
})

onBeforeUnmount(() => {
  if (mediaQuery?.removeEventListener) {
    mediaQuery.removeEventListener(
      'change',
      syncOrientationGuard,
    )
  } else {
    mediaQuery?.removeListener(
      syncOrientationGuard,
    )
  }

  document.body.classList.remove(
    'tablet-portrait-locked',
  )
})
</script>

<template>
  <Teleport to="body">
    <Transition name="orientation-guard">
      <section
        v-if="isVisible"
        class="tablet-orientation-guard"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tablet-orientation-title"
        aria-describedby="tablet-orientation-description"
      >
        <div class="tablet-orientation-guard__card">
          <div
            class="tablet-orientation-guard__icon"
            aria-hidden="true"
          >
            ↻
          </div>

          <p class="tablet-orientation-guard__brand">
            #SHOP
          </p>

          <h1 id="tablet-orientation-title">
            태블릿을 가로로 돌려주세요.
          </h1>

          <p id="tablet-orientation-description">
            #SHOP 태블릿 화면은 가로 방향에 최적화되어 있습니다.
            기기를 회전하면 자동으로 서비스를 이용할 수 있습니다.
          </p>
        </div>
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
:global(body.tablet-portrait-locked) {
  overflow: hidden;
}

.tablet-orientation-guard {
  position: fixed;
  z-index: 9999;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 36px;

  background:
    radial-gradient(
      circle at 25% 20%,
      rgb(255 255 255 / 24%),
      transparent 32%
    ),
    linear-gradient(
      145deg,
      var(--color-primary),
      var(--color-primary-strong)
    );

  overscroll-behavior: contain;
  touch-action: none;
}

.tablet-orientation-guard__card {
  width: min(100%, 520px);
  padding: 44px 40px;

  border: 1px solid rgb(255 255 255 / 48%);
  border-radius: 28px;
  background-color: rgb(255 255 255 / 95%);
  box-shadow: 0 24px 70px rgb(75 0 37 / 28%);

  text-align: center;
}

.tablet-orientation-guard__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 78px;
  height: 78px;

  border-radius: 24px;
  color: #ffffff;
  background-color: var(--color-primary);

  font-size: 48px;
  font-weight: 800;
  line-height: 1;

  animation: tablet-rotate-hint 1.8s ease-in-out infinite;
}

.tablet-orientation-guard__brand {
  margin: 24px 0 8px;

  color: var(--color-primary-strong);
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 0.5px;
}

.tablet-orientation-guard h1 {
  margin: 0;

  color: var(--color-text);
  font-size: 30px;
  letter-spacing: -0.8px;
}

.tablet-orientation-guard p:last-child {
  margin: 16px 0 0;

  color: var(--color-muted);
  font-size: 16px;
  line-height: 1.7;
  word-break: keep-all;
}

@keyframes tablet-rotate-hint {
  0%,
  100% {
    transform: rotate(-12deg);
  }

  50% {
    transform: rotate(78deg);
  }
}

.orientation-guard-enter-active,
.orientation-guard-leave-active {
  transition: opacity 0.2s ease;
}

.orientation-guard-enter-from,
.orientation-guard-leave-to {
  opacity: 0;
}
</style>
