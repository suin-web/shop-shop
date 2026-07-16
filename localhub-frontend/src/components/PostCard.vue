<script setup>
import { RouterLink } from 'vue-router'
import { formatShortDate } from '../utils/date'

defineProps({
  post: {
    type: Object,
    required: true,
  },
  number: {
    type: Number,
    required: true,
  },
})
</script>

<template>
  <tr class="post-row">
    <td class="post-number">
      {{ number }}
    </td>

    <td>
      <span class="post-tag">
        {{ post.tag || '기타' }}
      </span>
    </td>

    <td class="post-title-cell">
      <RouterLink
        :to="{
          name: 'post-detail',
          params: {
            id: post.id,
          },
        }"
        class="post-title-link"
      >
        <span class="post-title">
          {{ post.title }}
        </span>

        <span
          v-if="post.location_title"
          class="post-location"
        >
          {{ post.location_title }}
          <template v-if="post.location_dong">
            · {{ post.location_dong }}
          </template>
        </span>
      </RouterLink>
    </td>

    <td class="post-date">
      {{ formatShortDate(post.created_at) }}
    </td>

    <td class="post-views">
      {{ post.views }}
    </td>
  </tr>
</template>

<style scoped>
.post-row {
  border-bottom: 1px solid var(--color-border);
  transition: background-color 0.15s ease;
}

.post-row:hover {
  background-color: var(--color-primary-soft);
}

.post-row td {
  padding: 16px 12px;
  vertical-align: middle;
}

.post-number,
.post-date,
.post-views {
  color: var(--color-muted);
  text-align: center;
  white-space: nowrap;
}

.post-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-width: 52px;
  min-height: 28px;
  padding: 0 10px;

  border: 1px solid var(--color-primary-border);
  border-radius: 999px;

  color: var(--color-primary-strong);
  background-color: var(--color-primary-soft);

  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.post-title-link {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.post-title {
  overflow: hidden;

  color: var(--color-text);
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-title-link:hover .post-title {
  color: var(--color-primary-strong);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.post-location {
  overflow: hidden;

  color: var(--color-muted);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>