import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  MenuItem
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import bookCopyApi from '../../../api/bookCopyApi'
import { toast } from 'react-toastify'

function AddBookCopyDialog({ open, onClose, bookId }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      status: 'AVAILABLE'
    }
  })

  const queryClient = useQueryClient()

  const STATUS_OPTIONS = [
    { value: 'AVAILABLE', label: 'Sẵn sàng' },
    { value: 'BORROWED', label: 'Đang mượn' },
    { value: 'LOST', label: 'Mất' },
    { value: 'DAMAGED', label: 'Hư hỏng' }
  ]

  const mutation = useMutation({
    mutationFn: (payload) => bookCopyApi.createCopy(bookId, payload),
    onSuccess: () => {
      toast.success('Thêm bản sao thành công')
      queryClient.invalidateQueries(['book-copies', bookId])
      reset()
      onClose()
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Không thể thêm bản sao')
    }
  })

  const onSubmit = (values) => {
    const payload = {
      barcode: values.barcode,
      location: values.location,
      status: values.status || 'AVAILABLE',
      note: values.note || ''
    }

    mutation.mutate(payload)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Thêm bản sao</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Mã vạch"
            fullWidth
            {...register('barcode', { required: true })}
          />

          <TextField label="Vị trí" fullWidth {...register('location')} />

          <TextField
            label="Trạng thái"
            fullWidth
            select
            defaultValue="AVAILABLE"
            {...register('status')}
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Ghi chú"
            fullWidth
            multiline
            minRows={2}
            {...register('note')}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={mutation.isLoading}
        >
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddBookCopyDialog
