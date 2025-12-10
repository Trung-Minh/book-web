// src/api/axiosClient.js
import axios from 'axios'
import { toast } from 'react-toastify'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

axiosClient.defaults.headers['Cache-Control'] =
  'no-cache, no-store, must-revalidate'
axiosClient.defaults.headers['Pragma'] = 'no-cache'
axiosClient.defaults.headers['Expires'] = '0'

axiosClient.interceptors.request.use(async (config) => {
  const userString = localStorage.getItem('lms_user')
  if (userString) {
    const user = JSON.parse(userString)
    // Gửi ID lên để Backend check quyền
    if (user && user._id) {
      config.headers['x-user-id'] = user._id
    }
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response.data,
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
