<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <h1 class="text-2xl font-bold mb-6 text-white">Сообщества</h1>
    
    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <h2 class="text-xl font-bold mb-4 text-white">Создать сообщество</h2>
      <div class="mb-4">
        <label class="block text-gray-300 mb-2">Название</label>
        <input v-model="newCommunity.name" type="text" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
      </div>
      <div class="mb-4">
        <label class="block text-gray-300 mb-2">Описание</label>
        <textarea v-model="newCommunity.description" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" rows="3"></textarea>
      </div>
      <button @click="createCommunity" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Создать</button>
    </div>

    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500">
      <h2 class="text-xl font-bold mb-4 text-white">Все сообщества</h2>
      <div v-if="communities.length > 0">
        <div v-for="community in communities" :key="community.id" class="p-4 border-b border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-bold text-lg text-white">{{ community.name }}</h3>
              <p v-if="community.description" class="text-gray-400">{{ community.description }}</p>
              <p class="text-gray-500 text-sm mt-1">Участников: {{ community._count?.members || 0 }}</p>
              <p class="text-gray-500 text-sm">Администратор: {{ community.admin.name }}</p>
            </div>
            <div class="flex space-x-2">
              <router-link :to="`/communities/${community.id}`" class="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition-colors">Открыть</router-link>
              <button v-if="community.adminId === currentUser.id" @click="deleteCommunity(community.id)" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-500 transition-colors">Удалить</button>
            </div>
          </div>
        </div>
      </div>
      <p v-else class="text-gray-400">Нет сообществ</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api'

const communities = ref([])
const newCommunity = ref({ name: '', description: '' })
const currentUser = ref({ id: '' })

onMounted(async () => {
  const user = await api.users.getMe()
  currentUser.value = user
  loadCommunities()
})

const loadCommunities = async () => {
  communities.value = await api.communities.getAll()
}

const createCommunity = async () => {
  if (!newCommunity.value.name.trim()) return
  await api.communities.create(newCommunity.value)
  newCommunity.value = { name: '', description: '' }
  loadCommunities()
}

const deleteCommunity = async (id) => {
  if (confirm('Удалить сообщество?')) {
    await api.communities.delete(id)
    loadCommunities()
  }
}
</script>
