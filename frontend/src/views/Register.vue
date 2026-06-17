<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-900">
    <div class="bg-gray-800 p-8 rounded-lg shadow-lg border border-green-500 w-96">
      <h1 class="text-2xl font-bold mb-6 text-center text-green-400">Регистрация в MIN</h1>
      
      <form v-if="!showVerification" @submit.prevent="handleRegister">
        <div class="mb-4">
          <label class="block text-gray-300 mb-2">Имя</label>
          <input v-model="name" type="text" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required />
        </div>
        <div class="mb-4">
          <label class="block text-gray-300 mb-2">Email</label>
          <input v-model="email" type="email" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required />
        </div>
        <div class="mb-6">
          <label class="block text-gray-300 mb-2">Пароль</label>
          <input v-model="password" type="password" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required />
        </div>
        <button type="submit" class="w-full bg-green-600 text-white py-2 rounded hover:bg-green-500 transition-colors">Зарегистрироваться</button>
      </form>

      <form v-else @submit.prevent="handleVerify">
        <p class="text-gray-300 mb-4 text-center">Код подтверждения отправлен на {{ email }}</p>
        <p class="text-yellow-400 text-sm mb-4 text-center">Если код не пришел, проверьте папку Спам</p>
        <div class="mb-6">
          <label class="block text-gray-300 mb-2">Код подтверждения</label>
          <input v-model="verificationCode" type="text" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" required placeholder="123456" />
        </div>
        <button type="submit" class="w-full bg-green-600 text-white py-2 rounded hover:bg-green-500 transition-colors">Подтвердить</button>
      </form>

      <p class="mt-4 text-center text-gray-400">
        Уже есть аккаунт? <router-link to="/login" class="text-green-400 hover:text-green-300">Войти</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'

const router = useRouter()
const name = ref('')
const email = ref('')
const password = ref('')
const verificationCode = ref('')
const showVerification = ref(false)
const userId = ref('')

const handleRegister = async () => {
  const result = await api.auth.register({ name: name.value, email: email.value, password: password.value })
  if (result.userId) {
    userId.value = result.userId
    showVerification.value = true
  } else {
    alert(result.error || 'Ошибка регистрации')
  }
}

const handleVerify = async () => {
  const result = await api.auth.verify({ userId: userId.value, code: verificationCode.value })
  if (result.token) {
    localStorage.setItem('token', result.token)
    localStorage.setItem('user', JSON.stringify(result.user))
    router.push('/feed')
  } else {
    alert(result.error || 'Ошибка подтверждения')
  }
}
</script>
