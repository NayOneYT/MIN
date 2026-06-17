<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <div v-if="community" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-2xl font-bold text-white">{{ community.name }}</h1>
          <p v-if="community.description" class="text-gray-400">{{ community.description }}</p>
          <p class="text-gray-500 text-sm mt-1">Администратор: {{ community.admin.name }}</p>
        </div>
        <div v-if="!isBlocked">
          <button v-if="!isMember" @click="joinCommunity" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Вступить</button>
          <button v-else @click="leaveCommunity" class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-500 transition-colors">Выйти</button>
        </div>
      </div>
    </div>

    <div v-if="isBlocked" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-red-500 mb-6 text-center">
      <h2 class="text-2xl font-bold text-red-400 mb-4">Вы заблокированы в этом сообществе</h2>
      <p class="text-gray-300">Администратор заблокировал ваш доступ к этому сообществу.</p>
    </div>

    <div v-if="!isBlocked">
      <div v-if="isMember" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
        <h2 class="text-xl font-bold mb-4 text-white">Написать пост</h2>
        <textarea v-model="newPostContent" class="w-full p-3 bg-gray-700 border border-green-500 rounded text-white mb-4 focus:outline-none focus:ring-2 focus:ring-green-400" rows="3" placeholder="Что вы хотите опубликовать?"></textarea>
        <button @click="createPost" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Опубликовать</button>
      </div>

      <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
        <h2 class="text-xl font-bold mb-4 text-white">Посты сообщества</h2>
        <div v-if="posts.length > 0">
          <div v-for="post in posts" :key="post.id" class="p-4 border-b border-gray-700">
            <div class="flex items-center mb-2">
              <div v-if="post.author.avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
                <img :src="`http://localhost:3001${post.author.avatar}`" class="w-full h-full object-cover" />
              </div>
              <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                {{ post.author.name[0] }}
              </div>
              <div>
                <p class="font-bold text-white">{{ post.author.name }}</p>
                <p class="text-gray-400 text-sm">{{ new Date(post.createdAt).toLocaleString('ru') }}</p>
              </div>
            </div>
            <p class="mb-2 text-gray-200">{{ post.content }}</p>
            <button v-if="post.authorId === currentUser.id || isAdmin" @click="deletePost(post.id)" class="text-red-400 hover:text-red-300 text-sm">Удалить</button>
          </div>
        </div>
        <p v-else class="text-gray-400">Нет постов</p>
      </div>

      <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500">
        <h2 class="text-xl font-bold mb-4 text-white">Участники</h2>
        <div v-if="members.length > 0">
          <div v-for="member in members" :key="member.id" class="flex items-center p-3 border-b border-gray-700">
            <div v-if="member.avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
              <img :src="`http://localhost:3001${member.avatar}`" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
              {{ member.name[0] }}
            </div>
            <div>
              <p class="font-bold text-white">{{ member.name }}</p>
              <router-link :to="`/profile/${member.id}`" class="text-green-400 text-sm hover:text-green-300">Профиль</router-link>
              <button v-if="isAdmin && member.id !== currentUser.id" @click="blockUser(member.id)" class="text-red-400 hover:text-red-300 text-sm ml-2">Заблокировать</button>
            </div>
          </div>
        </div>
        <p v-else class="text-gray-400">Нет участников</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api'

const route = useRoute()
const community = ref(null)
const posts = ref([])
const members = ref([])
const newPostContent = ref('')
const currentUser = ref({ id: '' })

onMounted(async () => {
  const user = await api.users.getMe()
  currentUser.value = user
  loadCommunity()
})

const loadCommunity = async () => {
  community.value = await api.communities.getById(route.params.id)
  loadPosts()
  loadMembers()
}

const loadPosts = async () => {
  posts.value = await api.posts.getCommunityPosts(route.params.id)
}

const loadMembers = async () => {
  members.value = await api.communities.getMembers(route.params.id)
}

const isMember = computed(() => {
  return members.value.some(m => m.id === currentUser.value.id)
})

const isAdmin = computed(() => {
  return community.value?.adminId === currentUser.value.id
})

const isBlocked = computed(() => {
  return community.value?.isBlocked || false
})

const joinCommunity = async () => {
  await api.communities.join(route.params.id)
  loadMembers()
}

const leaveCommunity = async () => {
  await api.communities.leave(route.params.id)
  loadMembers()
}

const createPost = async () => {
  if (!newPostContent.value.trim()) return
  await api.posts.create({ content: newPostContent.value, communityId: route.params.id })
  newPostContent.value = ''
  loadPosts()
}

const deletePost = async (id) => {
  if (confirm('Удалить пост?')) {
    if (isAdmin.value) {
      await api.communities.deletePost(route.params.id, id)
    } else {
      await api.posts.delete(id)
    }
    loadPosts()
  }
}

const blockUser = async (userId) => {
  if (confirm('Заблокировать пользователя? Все его посты будут удалены.')) {
    await api.communities.blockUser(route.params.id, userId)
    loadMembers()
    loadPosts()
  }
}
</script>
