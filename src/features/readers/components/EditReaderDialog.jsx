// src/features/readers/components/EditReaderDialog.jsx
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
import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import readerApi from '../../../api/readerApi'

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Nam' },
  { value: 'FEMALE', label: 'Nữ' },
  { value: 'OTHER', label: 'Khác' }
]

const CARD_STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'LOCKED', label: 'Bị khóa' },
  { value: 'EXPIRED', label: 'Hết hạn' }
]

function EditReaderDialog({ open, onClose, reader }) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      dob: '',
      address: '',
      gender: 'OTHER',
      card_status: 'ACTIVE'
    }
  })

  // Đổ dữ liệu khi mở dialog
  useEffect(() => {
    if (open && reader) {
      reset({
        full_name: reader.full_name || '',
        email: reader.email || '',
        phone: reader.phone || '',
        dob: reader.dob ? reader.dob.slice(0, 10) : '',
        address: reader.address || '',
        gender: reader.gender || 'OTHER',
        card_status: reader.card_status || 'ACTIVE'
      })
    }
  }, [open, reader, reset])

  const mutation = useMutation({
    mutationFn: (payload) => readerApi.update(reader._id, payload),
    onSuccess: () => {
      toast.success('Cập nhật độc giả thành công')
      queryClient.invalidateQueries(['readers'])
      onClose()
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || 'Không thể cập nhật thông tin độc giả'
      )
    }
  })

  const onSubmit = (values) => {
    mutation.mutate(values)
  }

  const handleClose = () => {
    if (!mutation.isLoading) onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Cập nhật độc giả</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Họ và tên"
            fullWidth
            {...register('full_name', { required: 'Bắt buộc' })}
            error={!!errors.full_name}
            helperText={errors.full_name?.message}
          />

          <TextField
            label="Email"
            fullWidth
            {...register('email', { required: 'Bắt buộc' })}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <TextField
            label="Số điện thoại"
            fullWidth
            {...register('phone', { required: 'Bắt buộc' })}
            error={!!errors.phone}
            helperText={errors.phone?.message}
          />

          <TextField
            label="Ngày sinh"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register('dob')}
            error={!!errors.dob}
            helperText={errors.dob?.message}
          />

          <TextField
            label="Địa chỉ"
            fullWidth
            multiline
            minRows={2}
            {...register('address')}
          />

          <TextField select label="Giới tính" fullWidth {...register('gender')}>
            {GENDER_OPTIONS.map((g) => (
              <MenuItem key={g.value} value={g.value}>
                {g.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Trạng thái thẻ"
            fullWidth
            {...register('card_status')}
          >
            {CARD_STATUS_OPTIONS.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isLoading}>
          Hủy
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={mutation.isLoading}
        >
          Lưu thay đổi
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditReaderDialog
