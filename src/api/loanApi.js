// src/api/loanApi.js
import axiosClient from './axiosClient'

const loanApi = {
  // GET /loans?page=&limit=&search=
  getList(params) {
    return axiosClient.get('/loans', { params })
  },

  // GET /loans/:id
  getDetail(id) {
    return axiosClient.get(`/loans/${id}`)
  },

  // POST /loans
  create(payload) {
    return axiosClient.post('/loans', payload)
  },

  // PUT /loans/:id  (gia hạn, tạm để dành)
  extend(id, payload) {
    return axiosClient.put(`/loans/${id}`, payload)
  },

  // POST /loans/:id/return
  returnBooks(id, payload) {
    return axiosClient.post(`/loans/${id}/return`, payload)
  },

  approve(id) {
    return axiosClient.patch(`/loans/${id}/approve`)
  }
}

export default loanApi
