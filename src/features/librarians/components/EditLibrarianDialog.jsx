// src/features/librarians/components/EditLibrarianDialog.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack
} from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import librarianApi from '../../../api/librarianApi'

function EditLibrarianDialog({ open, onClose, librarian }) {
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
      position: '',
      start_date: '',
      salary_tier: ''
    }
  })

  useEffect(() => {
    if (open && librarian) {
      reset({
        full_name: librarian.full_name || '',
        email: librarian.email || '',
        phone: librarian.phone || '',
        dob: librarian.dob ? librarian.dob.slice(0, 10) : '',
        address: librarian.address || '',
        position: librarian.position || '',
        start_date: librarian.start_date
          ? librarian.start_date.slice(0, 10)
          : '',
        salary_tier:
          typeof librarian.salary_tier === 'number'
            ? String(librarian.salary_tier)
            : ''
      })
    }
  }, [open, librarian, reset])

  const mutation = useMutation({
    mutationFn: (payload) => librarianApi.update(librarian._id, payload),
    onSuccess: () => {
      toast.success('Cập nhật nhân viên thành công')
      queryClient.invalidateQueries(['librarians'])
      onClose()
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || 'Không thể cập nhật nhân viên'
      )
    }
  })

  const onSubmit = (values) => {
    const payload = {
      full_name: values.full_name,
      phone: values.phone,
      dob: values.dob || undefined,
      address: values.address || undefined,
      position: values.position || undefined,
      start_date: values.start_date || undefined,
      salary_tier: values.salary_tier ? Number(values.salary_tier) : undefined
    }
    mutation.mutate(payload)
  }

  const handleClose = () => {
    if (!mutation.isLoading) onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Chỉnh sửa nhân viên</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Họ và tên"
            fullWidth
            {...register('full_name', { required: 'Bắt buộc' })}
            error={!!errors.full_name}
            helperText={errors.full_name?.message}
          />

          {/* email chỉ hiển thị, không sửa (updateStaffSchema không có email) */}
          <TextField
            label="Email"
            fullWidth
            InputProps={{ readOnly: true }}
            {...register('email')}
          />

          <TextField label="Số điện thoại" fullWidth {...register('phone')} />

          <TextField
            label="Ngày sinh"
            type="date"
            InputLabelProps={{ shrink: true }}
            fullWidth
            {...register('dob')}
          />

          <TextField label="Địa chỉ" fullWidth {...register('address')} />

          <TextField label="Chức vụ" fullWidth {...register('position')} />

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
          Lưu thay đổi
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditLibrarianDialog
