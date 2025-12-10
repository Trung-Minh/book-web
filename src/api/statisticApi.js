// src/api/statisticApi.js
import axiosClient from './axiosClient'

const statisticApi = {
  // Thống kê mượn nhiều nhất
  getTopBorrowed(params) {
    return axiosClient.get('/statistics/top-borrowed', { params })
  },

  // Thống kê nhu cầu không được đáp ứng
  getUnmetDemand(params) {
    return axiosClient.get('/statistics/unmet-demand', { params })
  },

  logInterest(bookId) {
    return axiosClient.post('/statistics/log-interest', { book_id: bookId })
  }
}

export default statisticApi
