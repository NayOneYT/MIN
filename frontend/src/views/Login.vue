<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-900">
    <div class="bg-gray-800 p-8 rounded-lg shadow-lg border border-green-500 w-96">
      <h1 class="text-2xl font-bold mb-6 text-center text-green-400">Вход в MIN</h1>
      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label class="block text-gray-300 mb-2">Email</label>
          <input v-model="email" type="email" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required />
        </div>
        <div class="mb-6">
          <label class="block text-gray-300 mb-2">Пароль</label>
          <input v-model="password" type="password" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required />
        </div>
        <button type="submit" class="w-full bg-green-600 text-white py-2 rounded hover:bg-green-500 transition-colors">Войти</button>
      </form>
      <p class="mt-4 text-center text-gray-400">
        Нет аккаунта? <router-link to="/register" class="text-green-400 hover:text-green-300">Регистрация</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'

const router = useRouter()
const email = ref('')
const password = ref('')

const handleLogin = async () => {
  const result = await api.auth.login({ email: email.value, password: password.value })
  if (result.token) {
    localStorage.setItem('token', result.token)
    localStorage.setItem('user', JSON.stringify(result.user))
    router.push('/feed')
  } else {
    alert(result.error || 'Ошибка входа')
  }
}
</script>
