<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-6">
      <textarea v-model="newPostContent" class="w-full p-3 bg-gray-700 border border-green-500 rounded text-white mb-4 focus:outline-none focus:ring-2 focus:ring-green-400" rows="3" placeholder="Что у вас нового?"></textarea>
      <button @click="createPost" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Опубликовать</button>
    </div>
    
    <div v-for="post in posts" :key="post.id" class="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-500 mb-4">
      <div class="flex items-center mb-4">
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
      <p v-if="!editingPost || editingPost.id !== post.id" class="mb-4 text-gray-200">{{ post.content }}</p>
      <textarea v-else v-model="editContent" class="w-full p-3 bg-gray-700 border border-green-500 rounded text-white mb-4 focus:outline-none focus:ring-2 focus:ring-green-400" rows="3"></textarea>
      <div v-if="post.community" class="mb-4 text-sm text-gray-400">
        В сообществе: <router-link :to="`/communities/${post.community.id}`" class="text-green-400 hover:text-green-300">{{ post.community.name }}</router-link>
      </div>
      <div v-if="isCurrentUser(post.authorId)" class="flex space-x-2">
        <button v-if="!editingPost || editingPost.id !== post.id" @click="startEdit(post)" class="text-green-400 hover:text-green-300">Редактировать</button>
        <button v-else @click="saveEdit" class="text-green-400 hover:text-green-300">Сохранить</button>
        <button v-if="editingPost && editingPost.id === post.id" @click="cancelEdit" class="text-gray-400 hover:text-gray-300">Отмена</button>
        <button @click="deletePost(post.id)" class="text-red-400 hover:text-red-300">Удалить</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api'

const posts = ref([])
const newPostContent = ref('')
const editingPost = ref(null)
const editContent = ref('')
const currentUser = ref({ id: '' })

onMounted(async () => {
  const user = await api.users.getMe()
  currentUser.value = user
  loadPosts()
})

const loadPosts = async () => {
  posts.value = await api.posts.getAll()
}

const isCurrentUser = (authorId) => {
  return currentUser.value.id === authorId
}

const createPost = async () => {
  if (!newPostContent.value.trim()) return
  await api.posts.create({ content: newPostContent.value })
  newPostContent.value = ''
  loadPosts()
}

const startEdit = (post) => {
  editingPost.value = post
  editContent.value = post.content
}

const saveEdit = async () => {
  await api.posts.update(editingPost.value.id, { content: editContent.value })
  editingPost.value = null
  editContent.value = ''
  loadPosts()
}

const cancelEdit = () => {
  editingPost.value = null
  editContent.value = ''
}

const deletePost = async (id) => {
  if (confirm('Удалить пост?')) {
    await api.posts.delete(id)
    loadPosts()
  }
}
</script>
