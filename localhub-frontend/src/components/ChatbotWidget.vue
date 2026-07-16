<script setup>
import {
  computed,
  nextTick,
  ref,
} from 'vue'

import LocationResultCard from './LocationResultCard.vue'
import { useChatSession } from '../stores/chatSession'

const props = defineProps({
  mode: {
    type: String,
    default: 'floating',
    validator(value) {
      return ['docked', 'floating'].includes(value)
    },
  },
})

const emit = defineEmits([
  'select-location',
])

const {
  messages,
  isSending,
  serviceError,
  submitChatMessage,
  clearServiceError,
  clearConversation,
} = useChatSession()

function getInitialOpenState() {
  if (props.mode !== 'docked') {
    return false
  }

  if (typeof window === 'undefined') {
    return true
  }

  return !window.matchMedia(
    '(max-width: 768px)',
  ).matches
}

const inputMessage = ref('')
const inputError = ref('')
const isOpen = ref(getInitialOpenState())
const messageList = ref(null)
const messageInput = ref(null)

const characterCount = computed(() => {
  return inputMessage.value.length
})

const canSubmit = computed(() => {
  return (
    inputMessage.value.trim().length > 0 &&
    !isSending.value
  )
})

async function scrollToBottom() {
  await nextTick()

  if (!messageList.value) {
    return
  }

  messageList.value.scrollTop =
    messageList.value.scrollHeight
}

async function openChat() {
  isOpen.value = true

  await nextTick()
  await scrollToBottom()

  messageInput.value?.focus()
}

function closeChat() {
  isOpen.value = false
}

function clearInputError() {
  inputError.value = ''
  clearServiceError()
}

async function handleSubmit() {
  if (isSending.value) {
    return
  }

  const message = inputMessage.value.trim()

  inputError.value = ''
  clearServiceError()

  if (!message) {
    inputError.value = '메시지를 입력해 주세요.'
    messageInput.value?.focus()
    return
  }

  if (message.length > 500) {
    inputError.value =
      '메시지는 500자 이하로 입력해 주세요.'
    messageInput.value?.focus()
    return
  }

  inputMessage.value = ''

  await submitChatMessage(message)
  await scrollToBottom()

  messageInput.value?.focus()
}

function handleInputKeydown(event) {
  if (
    event.key === 'Enter' &&
    !event.shiftKey
  ) {
    event.preventDefault()
    handleSubmit()
  }
}

function handleSelectLocation(location) {
  emit('select-location', location)

  const isMobile =
    typeof window !== 'undefined' &&
    window.matchMedia(
      '(max-width: 768px)',
    ).matches

  if (
    props.mode === 'floating' ||
    isMobile
  ) {
    isOpen.value = false
  }
}
</script>

<template>
  <div
    class="chatbot-widget"
    :class="[
      `chatbot-widget--${mode}`,
      {
        'chatbot-widget--open': isOpen,
        'chatbot-widget--closed': !isOpen,
      },
    ]"
  >
    <button
      v-if="!isOpen"
      type="button"
      class="chatbot-launcher"
      aria-label="#SHOP 쇼핑 가이드 열기"
      @click="openChat"
    >
      <span aria-hidden="true">🤖</span>
      <span class="chatbot-launcher__label">
        쇼핑 가이드
      </span>
    </button>

    <section
      v-show="isOpen"
      class="chatbot-panel"
      aria-label="#SHOP 쇼핑 가이드"
    >
      <header class="chatbot-header">
        <div class="chatbot-header__copy">
          <h2>#SHOP 쇼핑 가이드</h2>
          <p>
            장소 추천과 커뮤니티 후기를 함께 찾아드려요.
          </p>
        </div>

        <div class="chatbot-header__actions">
          <button
            type="button"
            class="chatbot-reset-button"
            aria-label="대화 내용 초기화"
            @click="clearConversation"
          >
            새 대화
          </button>

          <button
            type="button"
            class="chatbot-close-button"
            aria-label="챗봇 닫기"
            @click="closeChat"
          >
            ×
          </button>
        </div>
      </header>

      <div
        ref="messageList"
        class="chatbot-messages"
        aria-live="polite"
      >
        <div
          v-for="message in messages"
          :key="message.id"
          class="chat-message"
          :class="{
            'chat-message--assistant':
              message.role === 'assistant',
            'chat-message--user':
              message.role === 'user',
          }"
        >
          <div class="message-role">
            {{
              message.role === 'assistant'
                ? '🤖'
                : '👤'
            }}
          </div>

          <div class="message-body">
            <p class="message-bubble">
              {{ message.text }}
            </p>

            <div
              v-if="message.recommendations?.length"
              class="recommendation-list"
            >
              <LocationResultCard
                v-for="recommendation in message.recommendations"
                :key="recommendation.location.id"
                :recommendation="recommendation"
                @select-location="handleSelectLocation"
              />
            </div>
          </div>
        </div>

        <div
          v-if="isSending"
          class="chat-message chat-message--assistant"
        >
          <div class="message-role">🤖</div>

          <div class="message-body">
            <div
              class="message-bubble loading-bubble"
              aria-label="답변 생성 중"
            >
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </div>

      <p
        v-if="serviceError"
        class="chatbot-error"
        role="alert"
      >
        {{ serviceError }}
      </p>

      <form
        class="chatbot-composer"
        @submit.prevent="handleSubmit"
      >
        <label
          for="chatbot-message"
          class="visually-hidden"
        >
          챗봇 메시지
        </label>

        <textarea
          id="chatbot-message"
          ref="messageInput"
          v-model="inputMessage"
          rows="2"
          maxlength="500"
          class="chatbot-input"
          placeholder="예: 은행동에서 종합 물품 쇼핑할 곳 추천해줘"
          :disabled="isSending"
          :aria-invalid="Boolean(inputError)"
          @input="clearInputError"
          @keydown="handleInputKeydown"
        />

        <div class="composer-footer">
          <div>
            <p
              v-if="inputError"
              class="input-error"
            >
              {{ inputError }}
            </p>

            <span
              v-else
              class="character-count"
            >
              {{ characterCount }}/500
            </span>
          </div>

          <button
            type="submit"
            class="chat-submit-button"
            :disabled="!canSubmit"
          >
            {{ isSending ? '답변 중' : '전송' }}
          </button>
        </div>
      </form>
    </section>
  </div>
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

.chatbot-widget {
  position: relative;

  min-width: 0;
  height: 100%;
}

.chatbot-launcher {
  z-index: 1100;

  display: flex;
  align-items: center;
  gap: 8px;

  min-height: 52px;
  padding: 0 18px;

  border: 0;
  border-radius: 999px;

  color: #ffffff;
  background-color: var(--color-primary-strong);
  box-shadow: var(--shadow-medium);

  font-weight: 750;
}

.chatbot-launcher span:first-child {
  font-size: 20px;
}

.chatbot-widget--docked .chatbot-launcher {
  position: absolute;
  top: 0;
  right: 0;
}

.chatbot-widget--floating .chatbot-launcher {
  position: fixed;
  right: 20px;
  bottom: 20px;
}

.chatbot-panel {
  display: flex;
  overflow: hidden;
  flex-direction: column;

  width: 100%;
  height: 650px;
  max-height: calc(100vh - 110px);

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-large);
  background-color: #ffffff;
  box-shadow: var(--shadow-small);
}

.chatbot-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 18px 20px;

  border-bottom: 1px solid var(--color-primary-border);
  background-color: var(--color-primary-soft);
}

.chatbot-header__copy {
  min-width: 0;
}

.chatbot-header h2 {
  margin: 0;

  color: var(--color-primary-strong);
  font-size: 17px;
  letter-spacing: -0.3px;
}

.chatbot-header p {
  margin: 5px 0 0;

  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.4;
}

.chatbot-header__actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.chatbot-reset-button {
  min-height: 32px;
  padding: 0 10px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-small);

  color: var(--color-primary-strong);
  background-color: #ffffff;

  font-size: 11px;
  font-weight: 700;
}

.chatbot-reset-button:hover {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.chatbot-close-button {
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

  font-size: 24px;
  line-height: 1;
}

.chatbot-close-button:hover {
  color: var(--color-primary-strong);
  background-color: #ffffff;
}

.chatbot-messages {
  display: flex;
  overflow-y: auto;
  flex: 1;
  flex-direction: column;
  gap: 18px;

  min-height: 0;
  padding: 20px;

  background-color: #fcfcfd;
}

.chat-message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.chat-message--user {
  flex-direction: row-reverse;
}

.message-role {
  display: flex;
  align-items: center;
  justify-content: center;

  flex: 0 0 auto;

  width: 30px;
  height: 30px;

  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: var(--shadow-small);

  font-size: 15px;
}

.message-body {
  display: flex;
  flex-direction: column;
  gap: 10px;

  max-width: calc(100% - 40px);
}

.chat-message--user .message-body {
  align-items: flex-end;
}

.message-bubble {
  width: fit-content;
  max-width: 100%;
  padding: 11px 13px;
  margin: 0;

  border: 1px solid var(--color-border);
  border-radius:
    4px
    var(--radius-medium)
    var(--radius-medium)
    var(--radius-medium);

  color: var(--color-text);
  background-color: #ffffff;

  font-size: 13px;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.chat-message--user .message-bubble {
  border-color: var(--color-primary-border);
  border-radius:
    var(--radius-medium)
    4px
    var(--radius-medium)
    var(--radius-medium);

  color: #672040;
  background-color: var(--color-primary-soft);
}

.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: 12px;

  width: 100%;
}

.loading-bubble {
  display: flex;
  align-items: center;
  gap: 5px;

  min-height: 40px;
}

.loading-bubble span {
  width: 7px;
  height: 7px;

  border-radius: 50%;
  background-color: var(--color-primary);

  animation: chatbot-bounce 1.2s infinite ease-in-out;
}

.loading-bubble span:nth-child(2) {
  animation-delay: 0.15s;
}

.loading-bubble span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes chatbot-bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.45;
  }

  30% {
    transform: translateY(-5px);
    opacity: 1;
  }
}

.chatbot-error {
  padding: 10px 16px;
  margin: 0;

  border-top: 1px solid rgb(214 69 69 / 18%);

  color: var(--color-danger);
  background-color: rgb(214 69 69 / 7%);

  font-size: 12px;
  line-height: 1.5;
}

.chatbot-composer {
  padding: 14px;

  border-top: 1px solid var(--color-border);
  background-color: #ffffff;
}

.chatbot-input {
  display: block;
  resize: none;

  width: 100%;
  min-height: 64px;
  padding: 10px 12px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);

  color: var(--color-text);
  background-color: #ffffff;

  font-size: 13px;
  line-height: 1.5;
}

.chatbot-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
  outline: none;
}

.chatbot-input[aria-invalid="true"] {
  border-color: var(--color-danger);
}

.composer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;

  margin-top: 9px;
}

.character-count,
.input-error {
  margin: 0;
  font-size: 11px;
}

.character-count {
  color: var(--color-muted);
}

.input-error {
  color: var(--color-danger);
  font-weight: 650;
}

.chat-submit-button {
  min-width: 70px;
  min-height: 36px;
  padding: 0 14px;

  border: 0;
  border-radius: var(--radius-small);

  color: #ffffff;
  background-color: var(--color-primary-strong);

  font-size: 13px;
  font-weight: 750;
}

.chat-submit-button:disabled {
  color: #ffffff;
  background-color: #c9cbd0;
}

.chatbot-widget--floating {
  height: auto;
}

.chatbot-widget--floating .chatbot-panel {
  position: fixed;
  z-index: 1150;
  right: 24px;
  bottom: 88px;

  width: min(390px, calc(100vw - 32px));
  height: min(650px, calc(100vh - 120px));
  max-height: none;

  box-shadow: var(--shadow-medium);
}

@media (max-width: 768px) {
  .chatbot-widget--docked .chatbot-launcher {
    position: fixed;
    right: 16px;
    bottom: 16px;
    top: auto;
  }

  .chatbot-widget--docked .chatbot-panel,
  .chatbot-widget--floating .chatbot-panel {
    position: fixed;
    z-index: 1200;
    inset: 0;

    width: 100%;
    height: 100dvh;
    max-height: none;

    border: 0;
    border-radius: 0;
  }

  .chatbot-header {
    min-height: 70px;
    padding: 14px 16px;
  }

  .chatbot-messages {
    padding: 16px;
  }

  .chatbot-composer {
    padding:
      12px
      12px
      max(12px, env(safe-area-inset-bottom));
  }
}
</style>
