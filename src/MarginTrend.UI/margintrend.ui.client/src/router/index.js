import { createRouter, createWebHistory } from 'vue-router'
import DashboardPage from '../pages/DashboardPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import { useAuth } from '../composables/useAuth.js'

const isDevFrontendOnly = import.meta.env.DEV

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: { public: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const { isAuthenticated, authInitialized, initAuth } = useAuth()

  if (!authInitialized.value) {
    await initAuth()
  }

  if (!to.meta.public && !isAuthenticated.value) {
    if (isDevFrontendOnly && to.name === 'dashboard') {
      next()
      return
    }
    next({ name: 'login' })
  } else if (to.name === 'login' && isAuthenticated.value) {
    next({ name: 'dashboard' })
  } else {
    next()
  }
})

export default router
