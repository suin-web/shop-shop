<script setup>
import { computed } from 'vue'
import {
  RouterView,
  useRoute,
  useRouter,
} from 'vue-router'

import AppHeader from './components/AppHeader.vue'
import ChatbotWidget from './components/ChatbotWidget.vue'
import StatusToast from './components/StatusToast.vue'
import TabletLandscapeGuard from './components/TabletLandscapeGuard.vue'

const route = useRoute()
const router = useRouter()

const showFloatingChatbot = computed(() => {
  return route.meta.chatbotMode !== 'docked'
})

const isHomePage = computed(() => {
  return route.name === 'home'
})

function handleGlobalLocationSelect(location) {
  const locationId = Number(location?.id)

  if (
    !Number.isInteger(locationId) ||
    locationId <= 0
  ) {
    return
  }

  router.push({
    name: 'home',
    query: {
      location_id: String(locationId),
    },
    hash: '#shop-explorer',
  })
}
</script>

<template>
  <div class="app">
    <AppHeader />

    <main
      class="app-main"
      :class="{
        'app-main--home': isHomePage,
      }"
    >
      <RouterView />
    </main>

    <ChatbotWidget
      v-if="showFloatingChatbot"
      mode="floating"
      @select-location="handleGlobalLocationSelect"
    />

    <StatusToast />
    <TabletLandscapeGuard />
  </div>
</template>