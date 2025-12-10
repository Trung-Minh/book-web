// src/api/librarianApi.js
import axiosClient from './axiosClient'

const librarianApi = {
  getList: (params) => axiosClient.get('/librarians', { params }),

  getDetail: (id) => axiosClient.get(`/librarians/${id}`),

  update: (id, data) => axiosClient.put(`/librarians/${id}`, data),

  delete: (id) => axiosClient.delete(`/librarians/${id}`)
}

export default librarianApi
