<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="page not-found-page">
    <div class="not-found-card">
      <span
        class="not-found-code"
        aria-hidden="true"
      >
        404
      </span>

      <p class="not-found-eyebrow">
        PAGE NOT FOUND
      </p>

      <h1>
        페이지를 찾을 수 없습니다.
      </h1>

      <p class="not-found-description">
        입력한 주소가 잘못되었거나
        페이지가 이동 또는 삭제되었습니다.
      </p>

      <div class="not-found-actions">
        <RouterLink
          to="/"
          class="button button--primary"
        >
          홈으로
        </RouterLink>

        <RouterLink
          to="/board"
          class="button button--secondary"
        >
          게시판으로
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.not-found-page {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height:
    calc(100vh - 150px);
}

.not-found-card {
  width: min(100%, 620px);
  padding: 64px 30px;

  border: 1px solid
    var(--color-primary-border);
  border-radius:
    var(--radius-large);
  background-color: #ffffff;
  box-shadow:
    var(--shadow-small);

  text-align: center;
}

.not-found-code {
  display: block;

  color:
    var(--color-primary-soft);
  font-size: clamp(
    84px,
    17vw,
    150px
  );
  font-weight: 900;
  line-height: 0.8;
  letter-spacing: -8px;
}

.not-found-eyebrow {
  margin: 32px 0 10px;

  color:
    var(--color-primary-strong);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.not-found-card h1 {
  margin: 0;

  color: var(--color-text);
  font-size: 28px;
  letter-spacing: -0.8px;
}

.not-found-description {
  margin: 16px 0 0;

  color: var(--color-muted);
  line-height: 1.7;
}

.not-found-actions {
  display: flex;
  justify-content: center;
  gap: 9px;

  margin-top: 30px;
}

@media (max-width: 480px) {
  .not-found-card {
    padding:
      48px 20px;
  }

  .not-found-actions {
    flex-direction: column;
  }

  .not-found-actions .button {
    width: 100%;
  }
}
</style>