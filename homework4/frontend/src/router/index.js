import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SignupView from '../views/SignupView.vue'
import AddPostView from '../views/AddPostView.vue'
import PostView from '../views/PostView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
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
      path: '/add-post',
      name: 'add-post',
      component: AddPostView,
    },
    {
      path: '/posts/:id',
      name: 'post',
      component: PostView,
    },
  ],
})

export default router

