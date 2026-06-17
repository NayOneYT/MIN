const API_URL = 'http://localhost:3001/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  auth: {
    register: (data) => fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    
    verify: (data) => fetch(`${API_URL}/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    
    login: (data) => fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json())
  },
  
  users: {
    getProfile: (id) => fetch(`${API_URL}/users/profile/${id}`).then(r => r.json()),
    getMe: () => fetch(`${API_URL}/users/me`, { headers: getAuthHeader() }).then(r => r.json()),
    updateProfile: (data) => fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    search: (q, userId) => fetch(`${API_URL}/users/search?q=${q}&userId=${userId}`).then(r => r.json()),
    uploadAvatar: (file) => {
      const formData = new FormData()
      formData.append('avatar', file)
      return fetch(`${API_URL}/users/avatar`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData
      }).then(r => r.json())
    }
  },
  
  posts: {
    getAll: () => fetch(`${API_URL}/posts`, { headers: getAuthHeader() }).then(r => r.json()),
    getUserPosts: (userId) => fetch(`${API_URL}/posts/user/${userId}`).then(r => r.json()),
    getCommunityPosts: (communityId) => fetch(`${API_URL}/posts/community/${communityId}`).then(r => r.json()),
    create: (data) => fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id, data) => fetch(`${API_URL}/posts/${id}`, {
      method: 'PUT',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id) => fetch(`${API_URL}/posts/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    }).then(r => r.json())
  },
  
  friendships: {
    sendRequest: (receiverId) => fetch(`${API_URL}/friendships/request/${receiverId}`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    getRequests: () => fetch(`${API_URL}/friendships/requests`, { headers: getAuthHeader() }).then(r => r.json()),
    acceptRequest: (requestId) => fetch(`${API_URL}/friendships/accept/${requestId}`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    rejectRequest: (requestId) => fetch(`${API_URL}/friendships/reject/${requestId}`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    getFriends: () => fetch(`${API_URL}/friendships/friends`, { headers: getAuthHeader() }).then(r => r.json()),
    removeFriend: (friendId) => fetch(`${API_URL}/friendships/friends/${friendId}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    }).then(r => r.json())
  },
  
  communities: {
    create: (data) => fetch(`${API_URL}/communities`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    getAll: () => fetch(`${API_URL}/communities`).then(r => r.json()),
    getById: (id) => fetch(`${API_URL}/communities/${id}`, { headers: getAuthHeader() }).then(r => r.json()),
    join: (id) => fetch(`${API_URL}/communities/${id}/join`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    leave: (id) => fetch(`${API_URL}/communities/${id}/leave`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    getMembers: (id) => fetch(`${API_URL}/communities/${id}/members`).then(r => r.json()),
    delete: (id) => fetch(`${API_URL}/communities/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    }).then(r => r.json()),
    blockUser: (communityId, userId) => fetch(`${API_URL}/communities/${communityId}/block/${userId}`, {
      method: 'POST',
      headers: getAuthHeader()
    }).then(r => r.json()),
    deletePost: (communityId, postId) => fetch(`${API_URL}/communities/${communityId}/posts/${postId}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    }).then(r => r.json())
  },
  
  chats: {
    getConversations: () => fetch(`${API_URL}/chats/conversations`, { headers: getAuthHeader() }).then(r => r.json()),
    getConversation: (userId) => fetch(`${API_URL}/chats/conversations/${userId}`, { headers: getAuthHeader() }).then(r => r.json()),
    getMessages: (conversationId) => fetch(`${API_URL}/chats/messages/${conversationId}`, { headers: getAuthHeader() }).then(r => r.json()),
    sendMessage: (data) => fetch(`${API_URL}/chats/messages`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json())
  }
};
