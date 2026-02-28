import { api, uploadFile } from './api';

export const auth = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: (data: any) => api.post('/auth/logout', data),
};

export const users = {
  getProfile: () => api.get('/me/profile'),
  createProfile: (data: any) => api.post('/me/profile', data),
  updateProfile: (data: any) => api.patch('/me/profile', data),
  searchProfiles: (query: string) => api.get(`/profiles?query=${encodeURIComponent(query)}`),
  getUserProfile: (userId: string) => api.get(`/profiles/${userId}`),
  deleteAccount: () => api.delete('/me'),
};

export const media = {
  upload: (file: File) => uploadFile('/media', file),
};

export const posts = {
  create: (data: any) => api.post('/posts', data),
  getFeed: (skip = 0, limit = 20) => api.get(`/feed?skip=${skip}&limit=${limit}`),
  getUserPosts: (userId: string, skip = 0, limit = 20) => api.get(`/users/${userId}/posts?skip=${skip}&limit=${limit}`),
  getMyPosts: (skip = 0, limit = 20) => api.get(`/me/posts?skip=${skip}&limit=${limit}`),
  getPost: (postId: string) => api.get(`/posts/${postId}`),
  update: (postId: string, data: any) => api.patch(`/posts/${postId}`, data),
  delete: (postId: string) => api.delete(`/posts/${postId}`),
  like: (postId: string) => api.post(`/posts/${postId}/likes`),
  unlike: (postId: string) => api.delete(`/posts/${postId}/likes`),
};

export const comments = {
  getForPost: (postId: string) => api.get(`/posts/${postId}/comments`),
  create: (postId: string, data: any) => api.post(`/posts/${postId}/comments`, data),
  update: (commentId: string, data: any) => api.patch(`/comments/${commentId}`, data),
  delete: (commentId: string) => api.delete(`/comments/${commentId}`),
};

export const friends = {
  sendRequest: (userId: string) => api.post('/friends/requests', { userId }),
  getIncoming: () => api.get('/friends/requests/incoming'),
  getOutgoing: () => api.get('/friends/requests/outgoing'),
  acceptRequest: (userId: string) => api.post(`/friends/requests/${userId}/accept`),
  declineRequest: (userId: string) => api.post(`/friends/requests/${userId}/decline`),
  cancelRequest: (userId: string) => api.delete(`/friends/requests/${userId}`),
  getFriends: () => api.get('/friends'),
  unfriend: (userId: string) => api.delete(`/friends/${userId}`),
};

export const messaging = {
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (userId: string, skip = 0, limit = 50) => api.get(`/messages/${userId}?skip=${skip}&limit=${limit}`),
  send: (userId: string, data: any) => api.post(`/messages/${userId}`, data),
  delete: (messageId: string) => api.delete(`/messages/${messageId}`),
};