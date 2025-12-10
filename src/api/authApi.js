// src/api/authApi.js
import axiosClient from './axiosClient'

const authApi = {
  login: (data) => axiosClient.post('/users/login', data),
  registerReader: (data) => axiosClient.post('/users/register-reader', data)
}

export default authApi
