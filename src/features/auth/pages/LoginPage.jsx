// src/features/auth/pages/LoginPage.jsx
import { Box, Paper, Typography, TextField, Button, Stack } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import authApi from '../../../api/authApi'
import { Link } from 'react-router-dom'
import { Link as MuiLink } from '@mui/material'

function LoginPage() {
  const { register, handleSubmit } = useForm()
  const navigate = useNavigate()

  const loginMutation = useMutation({
    mutationFn: (data) => authApi.login(data),
    onSuccess: (res) => {
      const user = res?.data

      if (user) {
        // Nếu đúng quyền -> Cho vào
        localStorage.setItem('lms_user', JSON.stringify(user))
        toast.success('Đăng nhập thành công')
        if (user.role === 'ADMIN' || user.role === 'LIBRARIAN') {
          navigate('/admin')
        } else {
          navigate('/')
        }
      } else {
        toast.error('Có lỗi xảy ra, vui lòng thử lại')
      }
    },
    onError: (error) => {
      toast.error('Tên đăng nhập hoặc mật khẩu không đúng')
    }
  })

  const onSubmit = (values) => {
    loginMutation.mutate(values)
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Paper
        elevation={4}
        sx={{
          maxWidth: 420,
          width: '100%',
          p: 4,
          borderRadius: 4
        }}
      >
        <Typography variant="h5" fontWeight={700} mb={2}>
          LMS Admin Login
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Đăng nhập để quản lý thư viện.
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2.5}>
            <TextField
              label="Username"
              fullWidth
              {...register('username', { required: true })}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              {...register('password', { required: true })}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loginMutation.isLoading}
            >
              {loginMutation.isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Button>

            <Box textAlign="center" mt={2}>
              <Typography variant="body2" color="text.secondary">
                Chưa có tài khoản?{' '}
                <MuiLink
                  component={Link}
                  to="/register"
                  underline="hover"
                  sx={{ fontWeight: 600 }}
                >
                  Đăng ký ngay
                </MuiLink>
              </Typography>
            </Box>
          </Stack>
        </form>
      </Paper>
    </Box>
  )
}

export default LoginPage
