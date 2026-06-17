<template>
  <div class="min-h-screen bg-gray-900">
    <nav v-if="isLoggedIn" class="bg-gray-800 shadow-lg border-b border-green-500">
      <div class="max-w-6xl mx-auto px-4">
        <div class="flex justify-between items-center h-16">
          <router-link to="/feed" class="text-2xl font-bold text-green-400 hover:text-green-300 transition-colors">MIN</router-link>
          <div class="flex space-x-6">
            <router-link to="/feed" class="text-gray-300 hover:text-green-400 transition-colors">Лента</router-link>
            <router-link to="/friends" class="text-gray-300 hover:text-green-400 transition-colors">Друзья</router-link>
            <router-link to="/communities" class="text-gray-300 hover:text-green-400 transition-colors">Сообщества</router-link>
            <router-link to="/chats" class="text-gray-300 hover:text-green-400 transition-colors">Сообщения</router-link>
            <router-link :to="`/profile/${currentUser.id}`" class="text-gray-300 hover:text-green-400 transition-colors">Профиль</router-link>
            <button @click="logout" class="text-green-400 hover:text-green-300 transition-colors">Выйти</button>
          </div>
        </div>
      </div>
    </nav>
    <router-view :key="$route.path" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api } from './api'

const router = useRouter()
const isLoggedIn = ref(!!localStorage.getItem('token'))
const currentUser = ref({ id: '' })

const checkAuth = () => {
  isLoggedIn.value = !!localStorage.getItem('token')
}

onMounted(async () => {
  checkAuth()
  if (isLoggedIn.value) {
    const user = await api.users.getMe()
    currentUser.value = user
  }
})

watch(() => router.currentRoute.value, () => {
  checkAuth()
  if (isLoggedIn.value && !currentUser.value.id) {
    api.users.getMe().then(user => {
      currentUser.value = user
    })
  }
})

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  isLoggedIn.value = false
  currentUser.value = { id: '' }
  router.push('/login')
}
</script>
