import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Box,
  IconButton,
  Typography
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import bookApi from '../../../api/bookApi'
import { toast } from 'react-toastify'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import DeleteIcon from '@mui/icons-material/Delete'

const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http')) return imagePath

  const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '')
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`

  return `${baseUrl}${cleanPath}?t=${new Date().getTime()}`
}

function EditBookDialog({ open, onClose, bookId }) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset } = useForm()

  // 1. State quản lý ảnh
  const [selectedImage, setSelectedImage] = useState(null) // URL preview
  const [imageFile, setImageFile] = useState(null) // File object để upload

  // LOAD BOOK DATA
  const { data: bookRes, isLoading } = useQuery({
    queryKey: ['book-detail', bookId],
    queryFn: () => bookApi.getDetail(bookId),
    enabled: open === true && !!bookId
  })

  const book = bookRes?.data

  // Prefill form & Image
  useEffect(() => {
    if (!open || !book) return

    reset({
      title: book.title || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publication_year: book.publication_year || '',
      description: book.description || '',
      authors: book.authors?.map((a) => a.name).join(', ') || '',
      category_code: book.category?.code || '',
      category_name: book.category?.name || '',
      keywords: book.keywords?.join(', ') || ''
    })

    if (book.image) {
      setSelectedImage(getImageUrl(book.image))
    } else {
      setSelectedImage(null)
    }
    setImageFile(null)
  }, [open, book, reset])

  // 2. Xử lý chọn file ảnh
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ảnh quá lớn (Max 5MB)')
        return
      }
      setImageFile(file)
      setSelectedImage(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setSelectedImage(null)
  }

  // UPDATE MUTATION
  const updateMutation = useMutation({
    mutationFn: (formData) => bookApi.update(bookId, formData),
    onSuccess: () => {
      toast.success('Cập nhật sách thành công')
      queryClient.invalidateQueries(['books'])
      queryClient.invalidateQueries(['book-detail', bookId])
      handleClose()
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Cập nhật thất bại')
    }
  })

  // 3. SUBMIT UPDATE (Chuyển sang FormData)
  const onSubmit = (values) => {
    const formData = new FormData()

    // Append các trường text
    formData.append('title', values.title)
    formData.append('isbn', values.isbn)
    formData.append('publisher', values.publisher)
    formData.append('publication_year', values.publication_year)
    formData.append('description', values.description)

    // Append Category
    formData.append('category[code]', values.category_code)
    formData.append('category[name]', values.category_name)

    // Append Authors
    if (values.authors) {
      const authorsArr = values.authors.split(',').map((n) => n.trim())
      authorsArr.forEach((name, index) => {
        formData.append(`authors[${index}][name]`, name)
      })
    }

    // Append Keywords
    if (values.keywords) {
      const keywordsArr = values.keywords.split(',').map((k) => k.trim())
      keywordsArr.forEach((kw, index) => {
        formData.append(`keywords[${index}]`, kw)
      })
    }

    // Append Image (Chỉ gửi nếu user chọn ảnh mới)
    if (imageFile) {
      formData.append('image', imageFile)
    }

    updateMutation.mutate(formData)
  }

  const handleClose = () => {
    reset()
    setImageFile(null)
    setSelectedImage(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Cập nhật sách</DialogTitle>

      <DialogContent dividers>
        {isLoading ? (
          'Đang tải dữ liệu...'
        ) : (
          <Stack spacing={2} sx={{ mt: 1 }}>
            {/* --- 4. UI Upload Ảnh --- */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                p: 2,
                border: '1px dashed #ccc',
                borderRadius: 2,
                bgcolor: '#fafafa'
              }}
            >
              {selectedImage ? (
                <Box sx={{ position: 'relative' }}>
                  <img
                    src={selectedImage}
                    alt="Cover Preview"
                    style={{
                      maxHeight: 200,
                      borderRadius: 8,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      objectFit: 'contain'
                    }}
                  />

                  <IconButton
                    size="small"
                    onClick={handleRemoveImage}
                    sx={{
                      position: 'absolute',
                      top: -10,
                      right: -10,
                      bgcolor: 'white',
                      border: '1px solid #eee',
                      '&:hover': { bgcolor: '#ffebee' }
                    }}
                  >
                    <DeleteIcon color="error" fontSize="small" />
                  </IconButton>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                  <CloudUploadIcon
                    sx={{ fontSize: 48, color: '#bdbdbd', mb: 1 }}
                  />
                  <Typography variant="body2">Hiện chưa có ảnh bìa</Typography>
                </Box>
              )}

              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUploadIcon />}
              >
                {selectedImage ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </Button>
            </Box>
            {/* ------------------------- */}

            <TextField label="Tiêu đề" fullWidth {...register('title')} />

            <TextField label="ISBN" fullWidth {...register('isbn')} />

            <TextField
              label="Nhà xuất bản"
              fullWidth
              {...register('publisher')}
            />

            <TextField
              label="Năm xuất bản"
              type="number"
              fullWidth
              {...register('publication_year')}
            />

            <TextField
              label="Tác giả (ngăn cách bằng dấu phẩy)"
              fullWidth
              {...register('authors')}
            />

            <TextField
              label="Mã thể loại"
              fullWidth
              {...register('category_code')}
            />

            <TextField
              label="Tên thể loại"
              fullWidth
              {...register('category_name')}
            />

            <TextField
              label="Từ khóa (ngăn cách bằng dấu phẩy)"
              fullWidth
              {...register('keywords')}
            />

            <TextField
              label="Mô tả"
              fullWidth
              multiline
              minRows={3}
              {...register('description')}
            />
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Hủy</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={updateMutation.isLoading}
        >
          {updateMutation.isLoading ? 'Đang cập nhật...' : 'Lưu thay đổi'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditBookDialog
