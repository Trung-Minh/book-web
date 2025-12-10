import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  Link as MuiLink,
  Grid
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import authApi from '../../../api/authApi'

function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()
  const navigate = useNavigate()

  const registerMutation = useMutation({
    mutationFn: (data) => authApi.registerReader(data),
    onSuccess: () => {
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.')
      navigate('/login')
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Đăng ký thất bại')
    }
  })

  const onSubmit = (values) => {
    registerMutation.mutate(values)
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4 // Padding top/bottom để không bị sát lề khi form dài
      }}
    >
      <Paper
        elevation={4}
        sx={{
          maxWidth: 600, // Form to hơn Login chút
          width: '100%',
          p: 4,
          borderRadius: 4
        }}
      >
        <Typography variant="h5" fontWeight={700} mb={1} align="center">
          Đăng Ký Thành Viên
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          mb={4}
          align="center"
        >
          Tạo tài khoản để mượn sách và quản lý hồ sơ thư viện.
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            {/* --- THÔNG TIN TÀI KHOẢN --- */}
            <Grid item xs={12} sm={6}>
              <TextField
                label="Username"
                fullWidth
                {...register('username', {
                  required: 'Username là bắt buộc',
                  minLength: { value: 3, message: 'Tối thiểu 3 ký tự' }
                })}
                error={!!errors.username}
                helperText={errors.username?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Mật khẩu"
                type="password"
                fullWidth
                {...register('password', {
                  required: 'Mật khẩu là bắt buộc',
                  minLength: { value: 6, message: 'Tối thiểu 6 ký tự' }
                })}
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            </Grid>

            {/* --- THÔNG TIN CÁ NHÂN --- */}
            <Grid item xs={12}>
              <TextField
                label="Họ và Tên"
                fullWidth
                {...register('full_name', { required: 'Họ tên là bắt buộc' })}
                error={!!errors.full_name}
                helperText={errors.full_name?.message}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                {...register('email', { required: 'Email là bắt buộc' })}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Số điện thoại"
                fullWidth
                {...register('phone', {
                  required: 'SĐT là bắt buộc',
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: 'Phải đúng 10 chữ số'
                  }
                })}
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label="Ngày sinh"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                {...register('dob', { required: 'Ngày sinh là bắt buộc' })}
                error={!!errors.dob}
                helperText={errors.dob?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Giới tính</InputLabel>
                <Select
                  label="Giới tính"
                  defaultValue="OTHER"
                  {...register('gender')}
                >
                  <MenuItem value="MALE">Nam</MenuItem>
                  <MenuItem value="FEMALE">Nữ</MenuItem>
                  <MenuItem value="OTHER">Khác</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Địa chỉ"
                fullWidth
                multiline
                rows={2}
                {...register('address', { required: 'Địa chỉ là bắt buộc' })}
                error={!!errors.address}
                helperText={errors.address?.message}
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 4, mb: 2, bgcolor: '#1e3a8a' }}
            disabled={registerMutation.isLoading}
          >
            {registerMutation.isLoading ? 'Đang xử lý...' : 'Đăng Ký Ngay'}
          </Button>

          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Đã có tài khoản?{' '}
              <MuiLink
                component={Link}
                to="/login"
                underline="hover"
                sx={{ fontWeight: 600 }}
              >
                Đăng nhập
              </MuiLink>
            </Typography>
          </Box>
        </form>
      </Paper>
    </Box>
  )
}

export default RegisterPage
