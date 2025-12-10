// src/features/librarians/components/LibrarianFormDialog.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import userApi from '../../../api/userApi'

function LibrarianFormDialog({ open, onClose }) {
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
      email: '',
      full_name: '',
      phone: '',
      dob: '',
      address: '',
      position: '',
      start_date: '',
      salary_tier: ''
    }
  })

  const mutation = useMutation({
    mutationFn: (payload) => userApi.registerStaff(payload),
    onSuccess: () => {
      toast.success('Tạo nhân viên thành công')
      queryClient.invalidateQueries(['librarians'])
      reset()
      onClose()
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Không thể tạo nhân viên mới')
    }
  })

  const onSubmit = (values) => {
    const payload = {
      username: values.username,
      password: values.password,
      email: values.email,
      full_name: values.full_name,
      phone: values.phone,
      dob: values.dob || undefined, // backend là Date, có thể gửi string ISO / yyyy-mm-dd
      address: values.address || undefined,
      position: values.position || 'LIBRARIAN',
      start_date: values.start_date || undefined,
      salary_tier: values.salary_tier ? Number(values.salary_tier) : undefined
    }

    mutation.mutate(payload)
  }

  const handleClose = () => {
    if (!mutation.isLoading) {
      reset()
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Thêm nhân viên thư viện</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {/* Account */}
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

          {/* Profile */}
          <TextField
            label="Họ và tên"
            fullWidth
            {...register('full_name', { required: 'Bắt buộc' })}
            error={!!errors.full_name}
            helperText={errors.full_name?.message}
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
            InputLabelProps={{ shrink: true }}
            fullWidth
            {...register('dob')}
          />
          <TextField label="Địa chỉ" fullWidth {...register('address')} />

          {/* Job info */}
          <TextField
            label="Chức vụ"
            placeholder="Thủ thư, Quản lý kho..."
            fullWidth
            {...register('position')}
          />
          <TextField
            label="Ngày vào làm"
            type="date"
            InputLabelProps={{ shrink: true }}
            fullWidth
            {...register('start_date')}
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
          disabled={mutation.isLoading}
        >
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LibrarianFormDialog
