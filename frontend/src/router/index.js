import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Feed from '../views/Feed.vue'
import Profile from '../views/Profile.vue'
import Friends from '../views/Friends.vue'
import Communities from '../views/Communities.vue'
import CommunityDetail from '../views/CommunityDetail.vue'
import Chats from '../views/Chats.vue'

const routes = [
  { path: '/', redirect: '/feed' },
  { path: '/login', component: Login },
  { path: '/register', component: Register },
  { path: '/feed', component: Feed },
  { path: '/profile/:id', component: Profile },
  { path: '/friends', component: Friends },
  { path: '/communities', component: Communities },
  { path: '/communities/:id', component: CommunityDetail },
  { path: '/chats', component: Chats }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const publicRoutes = ['/login', '/register']
  if (!publicRoutes.includes(to.path) && !token) {
    next('/login')
  } else if (publicRoutes.includes(to.path) && token) {
    next('/feed')
  } else {
    next()
  }
})

export default router
