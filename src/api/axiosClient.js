// src/api/axiosClient.js
import axios from 'axios'
import { toast } from 'react-toastify'

const axiosClient = axios.create({
  baseURL: 'http://localhost:8017/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Gắn token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor: chuẩn hoá data + bắt lỗi chung
axiosClient.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Có lỗi xảy ra, vui lòng thử lại.'

    toast.error(message)
    return Promise.reject(error)
  }
)

export default axiosClient
