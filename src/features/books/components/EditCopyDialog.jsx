// src/features/books/components/EditCopyDialog.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack
} from '@mui/material'
import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import bookCopyApi from '../../../api/bookCopyApi'

const STATUS_OPTIONS = [
  { value: 'AVAILABLE', label: 'AVAILABLE' },
  { value: 'BORROWED', label: 'BORROWED' },
  { value: 'LOST', label: 'LOST' },
  { value: 'DAMAGED', label: 'DAMAGED' }
]

function EditCopyDialog({ open, onClose, copy, bookId }) {
  const queryClient = useQueryClient()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      status: 'AVAILABLE',
      note: ''
    }
  })

  // Đổ data hiện tại vào form khi mở dialog
  useEffect(() => {
    if (open && copy) {
      reset({
        status: copy.status || 'AVAILABLE',
        note: copy.note || ''
      })
    }
  }, [open, copy, reset])

  const mutation = useMutation({
    mutationFn: (payload) => {
      if (!copy?._id) {
        throw new Error('Thiếu ID bản sao')
      }
      return bookCopyApi.update(copy._id, payload)
    },
    onSuccess: () => {
      toast.success('Cập nhật bản sao thành công')
      queryClient.invalidateQueries(['book-copies', bookId])
      onClose()
    },
    onError: (err) => {
      console.error('Update copy error:', err)
      toast.error(err?.response?.data?.message || 'Không thể cập nhật bản sao')
    }
  })

  const onSubmit = (values) => {
    console.log('SUBMIT', values, 'copyId =', copy?._id)
    mutation.mutate({
      status: values.status,
      note: values.note || ''
    })
  }

  const handleClose = () => {
    if (!mutation.isLoading) onClose()
  }

  const disableSubmit = !copy || mutation.isLoading

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Cập nhật bản sao</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {/* 1. Mã vạch – chỉ xem, mờ đi */}
          <TextField
            label="Mã vạch"
            fullWidth
            value={copy?.barcode || ''}
            disabled
          />

          {/* 2. Vị trí – chỉ xem, mờ đi */}
          <TextField
            label="Vị trí"
            fullWidth
            value={copy?.location || ''}
            disabled
          />

          {/* 3. Trạng thái – cho sửa, required */}
          <Controller
            name="status"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                select
                label="Trạng thái"
                fullWidth
                error={!!errors.status}
                helperText={errors.status ? 'Vui lòng chọn trạng thái' : ''}
                {...field}
              >
                {STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          {/* 4. Ghi chú */}
          <Controller
            name="note"
            control={control}
            render={({ field }) => (
              <TextField
                label="Ghi chú"
                multiline
                minRows={2}
                fullWidth
                {...field}
              />
            )}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isLoading}>
          Hủy
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={disableSubmit}
        >
          Lưu thay đổi
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditCopyDialog
