import axiosClient from './axiosClient'

const bookCopyApi = {
  // Tạo bản sao mới thuộc một quyển sách
  createCopy(bookId, payload) {
    return axiosClient.post(`/book-copies/books/${bookId}`, payload)
  },

  // Lấy chi tiết 1 bản sao
  getDetail(copyId) {
    return axiosClient.get(`/book-copies/${copyId}`)
  },

  // Update status + note
  update(copyId, payload) {
    return axiosClient.patch(`/book-copies/${copyId}/status`, payload)
  },

  // Xóa bản sao
  delete(copyId) {
    return axiosClient.delete(`/book-copies/${copyId}`)
  },

  getAvailableList: (params) => axiosClient.get('/book-copies', { params })
}

export default bookCopyApi
