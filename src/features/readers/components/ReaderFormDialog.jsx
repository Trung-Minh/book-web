// src/features/readers/components/ReaderFormDialog.jsx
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
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import readerApi from '../../../api/readerApi'

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Nam' },
  { value: 'FEMALE', label: 'Nữ' },
  { value: 'OTHER', label: 'Khác' }
]

function ReaderFormDialog({ open, onClose }) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      username: '',
      password: '',
      full_name: '',
      email: '',
      phone: '',
      dob: '',
      address: '',
      gender: 'OTHER'
    }
  })

  const mutation = useMutation({
    mutationFn: (payload) => readerApi.create(payload),
    onSuccess: () => {
      toast.success('Thêm độc giả mới thành công')
      queryClient.invalidateQueries(['readers'])
      reset()
      onClose()
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Không thể tạo độc giả mới')
    }
  })

  const onSubmit = (values) => {
    mutation.mutate(values)
  }

  const handleClose = () => {
    if (!mutation.isLoading) {
      reset()
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Thêm độc giả</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Tên đăng nhập"
            fullWidth
            {...register('username', { required: 'Bắt buộc' })}
            error={!!errors.username}
            helperText={errors.username?.message}
          />

          <TextField
            label="Mật khẩu"
            type="password"
            fullWidth
            {...register('password', { required: 'Bắt buộc' })}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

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
            {...register('dob', { required: 'Bắt buộc' })}
            error={!!errors.dob}
            helperText={errors.dob?.message}
          />

          <TextField
            label="Địa chỉ"
            fullWidth
            multiline
            minRows={2}
            {...register('address', { required: 'Bắt buộc' })}
            error={!!errors.address}
            helperText={errors.address?.message}
          />

          <TextField
            select
            label="Giới tính"
            fullWidth
            defaultValue="OTHER"
            {...register('gender')}
          >
            {GENDER_OPTIONS.map((g) => (
              <MenuItem key={g.value} value={g.value}>
                {g.label}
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
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ReaderFormDialog
