// src/api/userApi.js
import axiosClient from './axiosClient'

const userApi = {
  // Xóa user (và backend sẽ xử lý xóa luôn reader liên quan nếu có)
  delete(id) {
    return axiosClient.delete(`/users/${id}`)
  },

  registerStaff: (payload) => axiosClient.post('/users/register-staff', payload)

  // Nếu sau này cần, có thể thêm:
  // getList: (params) => axiosClient.get('/users', { params }),
  // getDetail: (id) => axiosClient.get(`/users/${id}`),
  // update: (id, data) => axiosClient.put(`/users/${id}`, data),
}

export default userApi
