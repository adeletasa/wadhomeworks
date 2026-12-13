import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SignupView from '../views/SignupView.vue'
import AddPostView from '../views/AddPostView.vue'
import PostView from '../views/PostView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/contacts',
      name: 'contacts',
      // loads the About page only when it is visited
      component: () => import('../views/ContactsView.vue'),
    },
    {
      // route for the signup page
      path: '/signup',
      name: 'signup',
      component: SignupView,
    },
    {
      // route for the login page
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/add-post',
      name: 'add-post',
      component: AddPostView,
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/:id',
      name: 'post',
      component: PostView,
      meta: { requiresAuth: true },
    },
  ],
})

// Check authentication before accessing protected pages
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) {
    return true
  }

  try {
    const response = await fetch('http://localhost:3000/api/auth', {
      credentials: 'include',
    })

    if (response.ok) {
      return true
    }
  } catch (error) {
    console.error('Authentication check failed', error)
  }

  return { name: 'login' }
})

export default router