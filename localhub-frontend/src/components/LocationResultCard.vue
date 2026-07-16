<script setup>
import {
  computed,
  ref,
  watch,
} from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  recommendation: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits([
  'select-location',
])

const imageVisible = ref(true)

const location = computed(() => {
  return props.recommendation?.location ?? {}
})

const posts = computed(() => {
  return Array.isArray(
    props.recommendation?.posts,
  )
    ? props.recommendation.posts
    : []
})

watch(
  () => location.value.image_url,
  () => {
    imageVisible.value = true
  },
)

function handleImageError() {
  imageVisible.value = false
}

function handleSelectLocation() {
  emit(
    'select-location',
    location.value,
  )
}
</script>

<template>
  <article class="location-result-card">
    <img
      v-if="
        location.image_url &&
        imageVisible
      "
      :src="location.image_url"
      :alt="`${location.title} 대표 이미지`"
      class="location-image"
      @error="handleImageError"
    >

    <div class="location-content">
      <div class="location-heading">
        <span class="location-category">
          {{
            location.category_name ||
            '쇼핑'
          }}
        </span>

        <h3 class="location-title">
          {{ location.title }}
        </h3>
      </div>

      <p
        v-if="location.address"
        class="location-address"
      >
        {{ location.address }}
      </p>

      <dl class="location-meta">
        <div v-if="location.dong">
          <dt>지역</dt>
          <dd>{{ location.dong }}</dd>
        </div>

        <div v-if="location.tel">
          <dt>연락처</dt>
          <dd>
            <a
              :href="`tel:${location.tel}`"
            >
              {{ location.tel }}
            </a>
          </dd>
        </div>
      </dl>

      <button
        type="button"
        class="location-map-button"
        @click="handleSelectLocation"
      >
        지도에서 보기
      </button>
    </div>

    <section
      class="related-posts"
      aria-label="관련 커뮤니티 게시글"
    >
      <h4 class="related-posts__title">
        커뮤니티 후기
      </h4>

      <ul
        v-if="posts.length > 0"
        class="related-posts__list"
      >
        <li
          v-for="post in posts"
          :key="post.id"
        >
          <RouterLink
            :to="{
              name: 'post-detail',
              params: {
                id: post.id,
              },
            }"
            class="related-post-link"
          >
            <strong>
              {{ post.title }}
            </strong>

            <span
              v-if="post.content_preview"
              class="related-post-preview"
            >
              {{ post.content_preview }}
            </span>

            <span class="related-post-meta">
              조회 {{ post.views ?? 0 }}
            </span>
          </RouterLink>
        </li>
      </ul>

      <p
        v-else
        class="no-related-posts"
      >
        아직 등록된 커뮤니티 후기가 없습니다.
      </p>
    </section>
  </article>
</template>

<style scoped>
.location-result-card {
  overflow: hidden;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-medium);
  background-color: #ffffff;
}

.location-image {
  display: block;

  width: 100%;
  height: 150px;

  object-fit: cover;
}

.location-content {
  padding: 15px;
}

.location-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.location-category {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-height: 24px;
  padding: 0 8px;

  border: 1px solid var(--color-primary-border);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 11px;
  font-weight: 750;
  white-space: nowrap;
}

.location-title {
  margin: 0;

  color: var(--color-text);
  font-size: 16px;
  line-height: 1.4;
}

.location-address {
  margin: 10px 0 0;

  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
}

.location-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;

  margin: 10px 0 0;
}

.location-meta div {
  display: flex;
  gap: 5px;

  font-size: 12px;
}

.location-meta dt {
  color: var(--color-muted);
  font-weight: 700;
}

.location-meta dd {
  margin: 0;
  color: var(--color-text);
}

.location-meta a:hover {
  color: var(--color-primary-strong);
  text-decoration: underline;
}

.location-map-button {
  width: 100%;
  min-height: 36px;
  padding: 0 12px;
  margin-top: 14px;

  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-small);

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 13px;
  font-weight: 700;
}

.location-map-button:hover {
  border-color: var(--color-primary);
  background-color: #ffffff;
}

.related-posts {
  padding: 14px 15px 15px;

  border-top: 1px solid var(--color-border);
  background-color: #fffafd;
}

.related-posts__title {
  margin: 0 0 10px;

  color: var(--color-text);
  font-size: 13px;
}

.related-posts__list {
  display: flex;
  flex-direction: column;
  gap: 8px;

  padding: 0;
  margin: 0;

  list-style: none;
}

.related-post-link {
  display: flex;
  flex-direction: column;
  gap: 4px;

  padding: 10px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  background-color: #ffffff;
}

.related-post-link:hover {
  border-color: var(--color-primary);
}

.related-post-link strong {
  overflow: hidden;

  color: var(--color-text);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.related-post-link:hover strong {
  color: var(--color-primary-strong);
}

.related-post-preview {
  display: -webkit-box;
  overflow: hidden;

  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.5;

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.related-post-meta {
  color: var(--color-muted);
  font-size: 11px;
}

.no-related-posts {
  margin: 0;

  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.5;
}
</style>