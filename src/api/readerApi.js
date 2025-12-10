// src/api/readerApi.js
import axiosClient from './axiosClient'

const readerApi = {
  // GET /readers?page=1&limit=10&search=...
  getList: (params) => axiosClient.get('/readers', { params }),

  // GET /readers/:id
  getDetail: (id) => axiosClient.get(`/readers/${id}`),

  // Tạo độc giả mới: dùng API /users/register-reader
  // để tạo cả user + reader cùng lúc
  create: (data) => axiosClient.post('/users/register-reader', data),

  // Cập nhật thông tin thẻ độc giả: /readers/:id
  update: (id, data) => axiosClient.put(`/readers/${id}`, data),

  // Xóa độc giả: /readers/:id
  delete: (id) => axiosClient.delete(`/readers/${id}`)
}

export default readerApi
