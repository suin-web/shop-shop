import { ref } from 'vue'

import { sendChat } from '../services/api'

let messageSequence = 1

const messages = ref([
  {
    id: messageSequence,
    role: 'assistant',
    text:
      '안녕하세요! 대전·충청 지역의 쇼핑 장소와 커뮤니티 후기를 찾아드릴게요. #SHOP 가이드에게 원하는 지역과 쇼핑 종류를 말씀해 주세요.',
    recommendations: [],
  },
])

const isSending = ref(false)
const serviceError = ref('')

function createMessageId() {
  messageSequence += 1
  return messageSequence
}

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

async function submitChatMessage(rawMessage) {
  const message = String(
    rawMessage ?? '',
  ).trim()

  if (!message || isSending.value) {
    return false
  }

  serviceError.value = ''

  messages.value.push({
    id: createMessageId(),
    role: 'user',
    text: message,
    recommendations: [],
  })

  isSending.value = true

  try {
    const response =
      await sendChat(message)

    const responseData =
      response?.data ?? {}

    messages.value.push({
      id: createMessageId(),
      role: 'assistant',
      text:
        responseData.response ||
        '답변을 생성하지 못했습니다.',
      recommendations:
        Array.isArray(
          responseData.recommendations,
        )
          ? responseData.recommendations
          : [],
    })

    return true
  } catch (error) {
    serviceError.value =
      getApiErrorMessage(
        error,
        '챗봇 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )

    return false
  } finally {
    isSending.value = false
  }
}

function clearServiceError() {
  serviceError.value = ''
}

function clearConversation() {
  messageSequence = 1

  messages.value = [
    {
      id: messageSequence,
      role: 'assistant',
      text:
        '안녕하세요! 대전·충청 지역의 쇼핑 장소와 커뮤니티 후기를 찾아드릴게요. #SHOP 가이드에게 원하는 지역과 쇼핑 종류를 말씀해 주세요.',
      recommendations: [],
    },
  ]

  serviceError.value = ''
}

export function useChatSession() {
  return {
    messages,
    isSending,
    serviceError,
    submitChatMessage,
    clearServiceError,
    clearConversation,
  }
}