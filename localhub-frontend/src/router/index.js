import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import BoardView from '../views/BoardView.vue'
import PostDetailView from '../views/PostDetailView.vue'
import PostWriteView from '../views/PostWriteView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      chatbotMode: 'docked',
    },
  },
  {
    path: '/board',
    name: 'board',
    component: BoardView,
  },
  {
    path: '/posts/new',
    name: 'post-create',
    component: PostWriteView,
  },
  {
    path: '/posts/:id(\\d+)',
    name: 'post-detail',
    component: PostDetailView,
    props: true,
  },
  {
    path: '/posts/:id(\\d+)/edit',
    name: 'post-edit',
    component: PostWriteView,
    props: true,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    if (to.hash) {
      return {
        el: to.hash,
        top: 92,
        behavior: 'smooth',
      }
    }

    // 같은 화면에서 location_id 같은 query만 바뀌는 경우
    // 현재 스크롤 위치를 유지한다.
    if (
      to.name === from.name &&
      to.path === from.path
    ) {
      return false
    }

    return {
      top: 0,
    }
  },
})

export default router
