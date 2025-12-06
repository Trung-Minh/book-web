// src/api/bookApi.js
import axiosClient from './axiosClient'

const bookApi = {
  getList: (params) => {
    // GET /api/v1/books
    return axiosClient.get('/books', { params })
  },
  getDetail: (id) => {
    return axiosClient.get(`/books/${id}`)
  },
  create: (data) => {
    return axiosClient.post('/books', data)
  },
  update: (id, data) => {
    return axiosClient.put(`/books/${id}`, data)
  },
  remove: (id) => {
    return axiosClient.delete(`/books/${id}`)
  }
}

export default bookApi
