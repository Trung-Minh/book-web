// src/api/bookApi.js
import axiosClient from './axiosClient'

const bookApi = {
  getList: (params) => axiosClient.get('/books', { params }),

  getDetail: (id) => axiosClient.get(`/books/${id}`),

  getCopiesByBook(bookId, params) {
    return axiosClient.get(`/book-copies/books/${bookId}`, { params })
  },

  create(formData) {
    return axiosClient.post('/books', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // PUT /books/:id
  update(id, data) {
    return axiosClient.put(`/books/${id}`, data)
  },

  // DELETE /books/:id
  delete(id) {
    return axiosClient.delete(`/books/${id}`)
  }
}

export default bookApi
