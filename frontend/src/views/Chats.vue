<template>
  <div class="max-w-4xl mx-auto py-8 px-4">
    <h1 class="text-2xl font-bold mb-6 text-white">Сообщения</h1>
    
    <div class="flex gap-6">
      <div class="w-1/3">
        <div class="bg-gray-800 p-4 rounded-lg shadow-lg border border-green-500">
          <h2 class="text-lg font-bold mb-4 text-white">Диалоги</h2>
          <div v-if="conversations.length > 0">
            <div v-for="conv in conversations" :key="conv.id" @click="selectConversation(conv)" class="p-3 border-b border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors" :class="{ 'bg-gray-700': selectedConversation?.id === conv.id }">
              <div class="flex items-center">
                <div v-if="(currentUserId === conv.userId1 ? conv.user2 : conv.user1).avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
                  <img :src="`http://localhost:3001${(currentUserId === conv.userId1 ? conv.user2 : conv.user1).avatar}`" class="w-full h-full object-cover" />
                </div>
                <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  {{ (currentUserId === conv.userId1 ? conv.user2 : conv.user1).name[0] }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-white truncate">{{ (currentUserId === conv.userId1 ? conv.user2 : conv.user1).name }}</p>
                  <p v-if="conv.messages.length > 0" class="text-gray-400 text-sm truncate">{{ conv.messages[0].content }}</p>
                </div>
              </div>
            </div>
          </div>
          <p v-else class="text-gray-400">Нет диалогов</p>
        </div>
      </div>
      
      <div class="w-2/3">
        <div v-if="selectedConversation" class="bg-gray-800 p-4 rounded-lg shadow-lg border border-green-500 h-[600px] flex flex-col">
          <div class="flex items-center mb-4 pb-4 border-b border-gray-700">
            <div v-if="(currentUserId === selectedConversation.userId1 ? selectedConversation.user2 : selectedConversation.user1).avatar" class="w-10 h-10 rounded-full overflow-hidden mr-3">
              <img :src="`http://localhost:3001${(currentUserId === selectedConversation.userId1 ? selectedConversation.user2 : selectedConversation.user1).avatar}`" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
              {{ (currentUserId === selectedConversation.userId1 ? selectedConversation.user2 : selectedConversation.user1).name[0] }}
            </div>
            <div>
              <p class="font-bold text-white">{{ (currentUserId === selectedConversation.userId1 ? selectedConversation.user2 : selectedConversation.user1).name }}</p>
            </div>
          </div>
          
          <div class="flex-1 overflow-y-auto mb-4 space-y-3">
            <div v-for="message in messages" :key="message.id" :class="message.senderId === currentUserId ? 'flex justify-end' : 'flex justify-start'">
              <div :class="message.senderId === currentUserId ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-200'" class="max-w-xs p-3 rounded-lg">
                <p>{{ message.content }}</p>
                <p class="text-xs opacity-70 mt-1">{{ new Date(message.createdAt).toLocaleTimeString('ru') }}</p>
              </div>
            </div>
          </div>
          
          <div class="flex gap-2">
            <input v-model="newMessage" type="text" class="flex-1 px-3 py-2 bg-gray-700 border border-green-500 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-400" placeholder="Написать сообщение..." @keyup.enter="sendMessage" />
            <button @click="sendMessage" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 transition-colors">Отправить</button>
          </div>
        </div>
        <div v-else class="bg-gray-800 p-4 rounded-lg shadow-lg border border-green-500 h-[600px] flex items-center justify-center">
          <p class="text-gray-400">Выберите диалог</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '../api'

const conversations = ref([])
const selectedConversation = ref(null)
const messages = ref([])
const newMessage = ref('')
const currentUserId = ref('')
let ws = null

onMounted(async () => {
  const user = await api.users.getMe()
  currentUserId.value = user.id
  loadConversations()
  connectWebSocket()
})

onUnmounted(() => {
  if (ws) {
    ws.close()
  }
})

const connectWebSocket = () => {
  ws = new WebSocket('ws://localhost:3002')
  
  ws.onopen = () => {
    ws.send(JSON.stringify({
      type: 'auth',
      userId: currentUserId.value
    }))
  }
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data)
    
    if (data.type === 'new_message') {
      if (selectedConversation.value && data.message.conversationId === selectedConversation.value.id) {
        messages.value.push(data.message)
      }
      loadConversations()
    }
  }
  
  ws.onerror = (error) => {
    console.log('WebSocket error:', error)
  }
  
  ws.onclose = () => {
    console.log('WebSocket disconnected')
    setTimeout(connectWebSocket, 3000)
  }
}

const loadConversations = async () => {
  conversations.value = await api.chats.getConversations()
}

const selectConversation = async (conv) => {
  selectedConversation.value = conv
  loadMessages()
}

const loadMessages = async () => {
  if (selectedConversation.value) {
    messages.value = await api.chats.getMessages(selectedConversation.value.id)
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || !selectedConversation.value) return
  
  const otherUserId = currentUserId.value === selectedConversation.value.userId1 
    ? selectedConversation.value.userId2 
    : selectedConversation.value.userId1
  
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'message',
      conversationId: selectedConversation.value.id,
      senderId: currentUserId.value,
      receiverId: otherUserId,
      content: newMessage.value
    }))
    
    newMessage.value = ''
  } else {
    await api.chats.sendMessage({
      conversationId: selectedConversation.value.id,
      content: newMessage.value,
      receiverId: otherUserId
    })
    
    newMessage.value = ''
    loadMessages()
  }
}
</script>
