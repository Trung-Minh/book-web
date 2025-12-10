import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  TextField,
  Typography,
  MenuItem,
  Box,
  IconButton
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import DeleteIcon from '@mui/icons-material/Delete'

import bookApi from '../../../api/bookApi'

function BookFormDialog({ open, onClose }) {
  const [selectedImage, setSelectedImage] = useState(null) // preview
  const [imageFile, setImageFile] = useState(null) // file thật

  const { register, handleSubmit, reset } = useForm()
  const queryClient = useQueryClient()

  // Reset mỗi lần mở dialog
  useEffect(() => {
    if (open) {
      reset()
      setSelectedImage(null)
      setImageFile(null)
    }
  }, [open, reset])

  const createMutation = useMutation({
    mutationFn: (formData) => bookApi.create(formData),
    onSuccess: () => {
      toast.success('Book created successfully')
      queryClient.invalidateQueries(['books'])
      handleClose()
    },
    onError: (err) => {
      console.error('Create book error:', err)
      toast.error(err?.response?.data?.message || 'An error occurred')
    }
  })

  // chọn file
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size too large (max 5MB)')
      return
    }

    setImageFile(file)
    setSelectedImage(URL.createObjectURL(file))
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setSelectedImage(null)
  }

  // SUBMIT
  const onSubmit = (values) => {
    try {
      const formData = new FormData()

      // text cơ bản
      formData.append('title', values.title || '')
      formData.append('isbn', values.isbn || '')
      formData.append('publication_year', values.publication_year || '')
      formData.append('publisher', values.publisher || '')
      formData.append('description', values.description || '')

      // category
      formData.append('category[code]', values.category_code || '')
      formData.append('category[name]', values.category_name || '')

      // policy
      formData.append('lending_policy[max_days]', values.max_days || 14)
      formData.append('lending_policy[max_renewals]', values.max_renewals || 1)
      formData.append(
        'lending_policy[allow_home_loan]',
        values.allow_home_loan ?? 'true'
      )

      // authors: tách bằng dấu phẩy nhưng không được phép throw lỗi
      if (values.authors) {
        values.authors
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((name, idx) => {
            formData.append(`authors[${idx}][name]`, name)
          })
      }

      // keywords
      if (values.keywords) {
        values.keywords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((kw, idx) => {
            formData.append(`keywords[${idx}]`, kw)
          })
      }

      // file ảnh
      if (imageFile) {
        formData.append('image', imageFile)
      }

      // debug nếu muốn
      for (const pair of formData.entries()) {
        console.log(pair[0], '=>', pair[1])
      }

      createMutation.mutate(formData)
    } catch (e) {
      console.error('onSubmit build FormData error:', e)
      toast.error('Lỗi khi chuẩn bị dữ liệu, xem console để biết thêm chi tiết')
    }
  }

  const handleClose = () => {
    if (!createMutation.isLoading) {
      reset()
      setSelectedImage(null)
      setImageFile(null)
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Add New Book</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {/* Upload + preview ảnh */}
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
                  alt="Preview"
                  style={{
                    maxHeight: 220,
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
                <Typography variant="body2">No cover image selected</Typography>
              </Box>
            )}

            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUploadIcon />}
            >
              Select Cover Image
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleFileChange}
              />
            </Button>
          </Box>

          {/* Form fields */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Title"
              fullWidth
              {...register('title', { required: true })}
            />
            <TextField label="ISBN" fullWidth {...register('isbn')} />
          </Stack>

          <Stack direction="row" spacing={2}>
            <TextField
              label="Publication Year"
              type="number"
              fullWidth
              {...register('publication_year')}
            />
            <TextField label="Publisher" fullWidth {...register('publisher')} />
          </Stack>

          <TextField
            label="Authors (comma separated)"
            placeholder="e.g. Nam Cao, To Hoai"
            fullWidth
            {...register('authors')}
          />

          <Stack direction="row" spacing={2}>
            <TextField
              label="Category Code"
              placeholder="LITR"
              sx={{ width: '30%' }}
              {...register('category_code')}
            />
            <TextField
              label="Category Name"
              placeholder="Fiction"
              fullWidth
              {...register('category_name')}
            />
          </Stack>

          <Typography variant="subtitle1" fontWeight={600}>
            Lending Policy
          </Typography>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Max Days"
              type="number"
              fullWidth
              defaultValue={14}
              {...register('max_days')}
            />
            <TextField
              label="Max Renewals"
              type="number"
              fullWidth
              defaultValue={1}
              {...register('max_renewals')}
            />
            <TextField
              label="Allow Home Loan"
              select
              sx={{ width: '40%' }}
              defaultValue="true"
              {...register('allow_home_loan')}
            >
              <MenuItem value="true">Yes</MenuItem>
              <MenuItem value="false">No</MenuItem>
            </TextField>
          </Stack>

          <TextField
            label="Keywords"
            placeholder="Literature, Society"
            fullWidth
            {...register('keywords')}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            minRows={3}
            {...register('description')}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={createMutation.isLoading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={createMutation.isLoading}
        >
          {createMutation.isLoading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default BookFormDialog
