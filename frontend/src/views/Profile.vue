<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <div v-if="user" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <div class="flex items-center mb-4">
        <div class="relative mr-4">
          <div v-if="user.avatar" class="w-20 h-20 rounded-full overflow-hidden">
            <img :src="`http://localhost:3001${user.avatar}`" class="w-full h-full object-cover" />
          </div>
          <div v-else class="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {{ user.name[0] }}
          </div>
          <label v-if="isOwnProfile" class="absolute bottom-0 right-0 bg-green-600 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer hover:bg-green-500 transition-colors">
            <span class="text-white text-xs">+</span>
            <input type="file" @change="uploadAvatar" accept="image/*" class="hidden" />
          </label>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">{{ user.name }}</h1>
          <p v-if="user.bio" class="text-gray-500 mt-2">{{ user.bio }}</p>
        </div>
      </div>
      <div v-if="isOwnProfile" class="mt-4">
        <button @click="showEditForm = !showEditForm" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Редактировать профиль</button>
      </div>
      <div v-if="!isOwnProfile" class="mt-4 flex space-x-2">
        <button v-if="!isFriend && !hasPendingRequest" @click="sendFriendRequest" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Добавить в друзья</button>
        <button v-if="isFriend" class="bg-gray-600 text-white px-4 py-2 rounded cursor-not-allowed">Уже в друзьях</button>
        <button v-if="hasPendingRequest" class="bg-gray-600 text-white px-4 py-2 rounded cursor-not-allowed">Заявка отправлена</button>
        <button @click="startChat" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Написать</button>
      </div>
    </div>

    <div v-if="showEditForm" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <h2 class="text-xl font-bold mb-4 text-white">Редактировать профиль</h2>
      <div class="mb-4">
        <label class="block text-gray-300 mb-2">Имя</label>
        <input v-model="editForm.name" type="text" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" />
      </div>
      <div class="mb-4">
        <label class="block text-gray-300 mb-2">О себе</label>
        <textarea v-model="editForm.bio" class="w-full px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" rows="3"></textarea>
      </div>
      <button @click="saveProfile" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Сохранить</button>
      <button @click="showEditForm = false" class="ml-2 text-gray-400 hover:text-gray-300">Отмена</button>
    </div>

    <h2 class="text-xl font-bold mb-4 text-white">Посты</h2>
    <div v-for="post in user?.posts || []" :key="post.id" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-4">
      <p class="mb-2 text-gray-200">{{ post.content }}</p>
      <p class="text-gray-400 text-sm">{{ new Date(post.createdAt).toLocaleString('ru') }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api'

const route = useRoute()
const user = ref(null)
const showEditForm = ref(false)
const editForm = ref({ name: '', bio: '' })
const currentUser = ref({ id: '' })
const isFriend = ref(false)
const hasPendingRequest = ref(false)

onMounted(async () => {
  const me = await api.users.getMe()
  currentUser.value = me
  user.value = await api.users.getProfile(route.params.id)
  editForm.value = { name: user.value.name, bio: user.value.bio || '' }
  
  if (!isOwnProfile.value) {
    await checkFriendshipStatus()
  }
})

const checkFriendshipStatus = async () => {
  const friends = await api.friendships.getFriends()
  isFriend.value = friends.some(f => f.id === route.params.id)
  
  if (!isFriend.value) {
    const requests = await api.friendships.getRequests()
    hasPendingRequest.value = requests.some(r => 
      r.senderId === currentUser.value.id && r.receiverId === route.params.id ||
      r.senderId === route.params.id && r.receiverId === currentUser.value.id
    )
  }
}

const isOwnProfile = computed(() => {
  return currentUser.value.id === route.params.id
})

const saveProfile = async () => {
  await api.users.updateProfile(editForm.value)
  user.value = await api.users.getProfile(route.params.id)
  showEditForm.value = false
}

const sendFriendRequest = async () => {
  await api.friendships.sendRequest(route.params.id)
  hasPendingRequest.value = true
}

const startChat = async () => {
  await api.chats.getConversation(route.params.id)
  window.location.href = '/chats'
}

const uploadAvatar = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  await api.users.uploadAvatar(file)
  user.value = await api.users.getProfile(route.params.id)
}
</script>
