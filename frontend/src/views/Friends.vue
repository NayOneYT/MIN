<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <h1 class="text-2xl font-bold mb-6 text-white">Друзья</h1>
    
    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <h2 class="text-xl font-bold mb-4 text-white">Поиск пользователей</h2>
      <div class="flex">
        <input v-model="searchQuery" type="text" class="flex-1 px-3 py-2 bg-gray-700 border border-green-500 rounded-l text-white focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="Поиск по имени или email" />
        <button @click="searchUsers" class="bg-green-600 text-white px-4 py-2 rounded-r hover:bg-green-500 transition-colors">Найти</button>
      </div>
      <div v-if="searchResults.length > 0" class="mt-4">
        <div v-for="user in searchResults" :key="user.id" class="flex items-center justify-between p-3 border-b border-gray-700">
          <div class="flex items-center">
            <div v-if="user.avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
              <img :src="`http://localhost:3001${user.avatar}`" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
              {{ user.name[0] }}
            </div>
            <div>
              <p class="font-bold text-white">{{ user.name }}</p>
              <p v-if="user.bio" class="text-gray-400 text-sm">{{ user.bio }}</p>
            </div>
          </div>
          <button @click="sendRequest(user.id)" class="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition-colors">Добавить</button>
        </div>
      </div>
    </div>

    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <h2 class="text-xl font-bold mb-4 text-white">Заявки в друзья</h2>
      <div v-if="requests.length > 0">
        <div v-for="request in requests" :key="request.id" class="flex items-center justify-between p-3 border-b border-gray-700">
          <div class="flex items-center">
            <div v-if="request.sender.avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
              <img :src="`http://localhost:3001${request.sender.avatar}`" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
              {{ request.sender.name[0] }}
            </div>
            <div>
              <p class="font-bold text-white">{{ request.sender.name }}</p>
              <p class="text-gray-400 text-sm">{{ new Date(request.createdAt).toLocaleString('ru') }}</p>
            </div>
          </div>
          <div class="flex space-x-2">
            <button @click="acceptRequest(request.id)" class="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition-colors">Принять</button>
            <button @click="rejectRequest(request.id)" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-500 transition-colors">Отклонить</button>
          </div>
        </div>
      </div>
      <p v-else class="text-gray-400">Нет заявок</p>
    </div>

    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500">
      <h2 class="text-xl font-bold mb-4 text-white">Мои друзья</h2>
      <div v-if="friends.length > 0">
        <div v-for="friend in friends" :key="friend.id" class="flex items-center justify-between p-3 border-b border-gray-700">
          <div class="flex items-center">
            <div v-if="friend.avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
              <img :src="`http://localhost:3001${friend.avatar}`" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
              {{ friend.name[0] }}
            </div>
            <div>
              <p class="font-bold text-white">{{ friend.name }}</p>
              <p v-if="friend.bio" class="text-gray-400 text-sm">{{ friend.bio }}</p>
            </div>
          </div>
          <div class="flex space-x-2">
            <router-link :to="`/profile/${friend.id}`" class="text-green-400 hover:text-green-300">Профиль</router-link>
            <button @click="startChat(friend.id)" class="text-green-400 hover:text-green-300">Написать</button>
            <button @click="removeFriend(friend.id)" class="text-red-400 hover:text-red-300">Удалить</button>
          </div>
        </div>
      </div>
      <p v-else class="text-gray-400">Нет друзей</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api'

const searchQuery = ref('')
const searchResults = ref([])
const requests = ref([])
const friends = ref([])

onMounted(() => {
  loadRequests()
  loadFriends()
})

const searchUsers = async () => {
  if (searchQuery.value.trim()) {
    const currentUser = await api.users.getMe()
    searchResults.value = await api.users.search(searchQuery.value, currentUser.id)
  }
}

const sendRequest = async (userId) => {
  const result = await api.friendships.sendRequest(userId)
  if (result.error) {
    alert(result.error)
  } else {
    alert('Заявка отправлена')
    searchResults.value = []
  }
}

const loadRequests = async () => {
  requests.value = await api.friendships.getRequests()
}

const acceptRequest = async (requestId) => {
  await api.friendships.acceptRequest(requestId)
  loadRequests()
  loadFriends()
}

const rejectRequest = async (requestId) => {
  await api.friendships.rejectRequest(requestId)
  loadRequests()
}

const loadFriends = async () => {
  friends.value = await api.friendships.getFriends()
}

const removeFriend = async (friendId) => {
  if (confirm('Удалить из друзей?')) {
    await api.friendships.removeFriend(friendId)
    loadFriends()
  }
}

const startChat = async (userId) => {
  await api.chats.getConversation(userId)
  window.location.href = '/chats'
}
</script>
