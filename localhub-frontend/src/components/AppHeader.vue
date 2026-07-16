<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <header class="site-header">
    <div class="site-header__bar">
      <RouterLink
        to="/"
        class="site-logo"
        aria-label="#SHOP 홈"
      >
        <span class="site-logo__accent">#</span>
        <span>SHOP</span>
      </RouterLink>

      <nav
        class="site-navigation"
        aria-label="주요 메뉴"
      >
        <RouterLink
          to="/"
          class="site-navigation__link"
        >
          HOME
        </RouterLink>

        <RouterLink
          to="/board"
          class="site-navigation__link"
        >
          BOARD
        </RouterLink>
      </nav>

      <div class="site-header__region">
        <span
          class="site-header__region-dot"
          aria-hidden="true"
        />

        <span>
          DAEJEON · CHUNGCHEONG
        </span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  z-index: 1000;
  top: 14px;
  left: 50%;

  width: min(
    calc(100% - 32px),
    var(--page-max-width)
  );
  margin: 0;

  transform: translateX(-50%);
}

.site-header__bar {
  display: grid;
  grid-template-columns:
    minmax(140px, 1fr)
    auto
    minmax(140px, 1fr);
  align-items: center;

  min-height: 66px;
  padding: 0 22px;

  border: 1px solid rgb(255 63 159 / 16%);
  border-radius: 15px;

  background-color: rgb(255 255 255 / 94%);
  box-shadow: 0 8px 28px rgb(25 20 23 / 10%);

  backdrop-filter: blur(14px);
}

.site-logo {
  justify-self: start;

  color: #202025;
  font-size: 25px;
  font-weight: 900;
  letter-spacing: -1px;
}

.site-logo__accent {
  color: var(--color-primary);
}

.site-navigation {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
}

.site-navigation__link {
  position: relative;

  padding: 22px 2px 20px;

  color: #6b5360;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.site-navigation__link:hover,
.site-navigation__link.router-link-exact-active {
  color: var(--color-primary-strong);
}

.site-navigation__link::after {
  position: absolute;
  right: 0;
  bottom: 13px;
  left: 0;

  height: 3px;

  border-radius: 999px;
  background-color: var(--color-primary);

  content: "";
  opacity: 0;
  transform: scaleX(0.3);
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.site-navigation__link:hover::after,
.site-navigation__link.router-link-exact-active::after {
  opacity: 1;
  transform: scaleX(1);
}

.site-header__region {
  display: flex;
  align-items: center;
  justify-self: end;
  gap: 7px;

  color: var(--color-muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.45px;
}

.site-header__region-dot {
  width: 7px;
  height: 7px;

  border-radius: 50%;
  background-color: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-soft);
}

@media (max-width: 720px) {
  .site-header {
    top: 8px;

    width: calc(100% - 20px);
  }

  .site-header__bar {
    grid-template-columns: auto 1fr;

    min-height: 58px;
    padding: 0 15px;
  }

  .site-logo {
    font-size: 20px;
  }

  .site-navigation {
    justify-self: end;
    gap: 18px;
  }

  .site-navigation__link {
    padding-top: 19px;
    padding-bottom: 17px;

    font-size: 11px;
  }

  .site-navigation__link::after {
    bottom: 10px;
  }

  .site-header__region {
    display: none;
  }
}
</style>
