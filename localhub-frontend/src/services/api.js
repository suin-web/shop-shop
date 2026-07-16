import axios from 'axios'

import * as mockApi from './mockApi'

const useMockApi =
  import.meta.env.VITE_USE_MOCK_API === 'true'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

function request(
  mockRequest,
  realRequest,
) {
  if (useMockApi) {
    return mockRequest()
  }

  return realRequest()
}

export const getLocations = (params = {}) =>
  request(
    () => mockApi.getLocations(params),
    () =>
      api.get('/api/locations', {
        params,
      }),
  )

export const getPosts = (params = {}) =>
  request(
    () => mockApi.getPosts(params),
    () =>
      api.get('/api/posts', {
        params,
      }),
  )

export const getPost = (id) =>
  request(
    () => mockApi.getPost(id),
    () => api.get(`/api/posts/${id}`),
  )

export const createPost = (payload) =>
  request(
    () => mockApi.createPost(payload),
    () => api.post('/api/posts', payload),
  )

export const verifyPostPassword = (
  id,
  password,
) =>
  request(
    () =>
      mockApi.verifyPostPassword(
        id,
        password,
      ),
    () =>
      api.post(
        `/api/posts/${id}/verify-password`,
        {
          password,
        },
      ),
  )

export const updatePost = (
  id,
  payload,
) =>
  request(
    () => mockApi.updatePost(id, payload),
    () =>
      api.put(
        `/api/posts/${id}`,
        payload,
      ),
  )

export const deletePost = (
  id,
  password,
) =>
  request(
    () =>
      mockApi.deletePost(id, password),
    () =>
      api.delete(`/api/posts/${id}`, {
        data: {
          password,
        },
      }),
  )

export const sendChat = (message) =>
  request(
    () => mockApi.sendChat(message),
    () =>
      api.post('/api/chat', {
        message,
      }),
  )

export const isMockApiEnabled = useMockApi

export default api