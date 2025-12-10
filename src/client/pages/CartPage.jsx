import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  TextField,
  Divider,
  Alert
} from '@mui/material'
import {
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import loanApi from '../../api/loanApi'
import { useState, useEffect } from 'react'

const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http')) return imagePath
  const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '')
  return `${baseUrl}${imagePath}`
}

function CartPage() {
  const navigate = useNavigate()
  const { cartItems, removeFromCart, clearCart } = useCart()
  const { register, handleSubmit } = useForm()

  const [readerId, setReaderId] = useState(null)

  const userString = localStorage.getItem('lms_user')
  const user = userString ? JSON.parse(userString) : null

  useEffect(() => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để xem giỏ hàng')
      navigate('/login')
      return
    }

    if (user.profile && user.profile._id) {
      setReaderId(user.profile._id)
    } else {
      if (user.role === 'READER') {
        toast.error('Không tìm thấy hồ sơ độc giả. Vui lòng liên hệ thủ thư.')
      }
    }
  }, [user, navigate])

  const createLoanMutation = useMutation({
    mutationFn: (data) => loanApi.create(data),
    onSuccess: (res) => {
      toast.success(
        'Gửi yêu cầu mượn sách thành công! Vui lòng chờ thủ thư duyệt.'
      )
      clearCart()
      navigate('/')
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra')
    }
  })

  const onSubmit = (values) => {
    if (!readerId) {
      toast.error('Không tìm thấy thông tin thẻ độc giả.')
      return
    }

    if (cartItems.length === 0) {
      toast.error('Giỏ hàng trống')
      return
    }

    // --- PAYLOAD CHUẨN CHO MƯỢN ONLINE ---
    const payload = {
      reader_id: readerId, // Dùng biến state đã check kỹ

      staff_id: null, // <--- QUAN TRỌNG: Để null để tạo phiếu PENDING

      items: cartItems.map((item) => item.copyId),
      note: values.note
    }

    createLoanMutation.mutate(payload)
  }

  // --- TRƯỜNG HỢP GIỎ HÀNG TRỐNG ---
  if (cartItems.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography
          variant="h4"
          fontWeight={700}
          color="text.secondary"
          gutterBottom
        >
          Giỏ hàng của bạn đang trống
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={4}>
          Hãy tìm kiếm những cuốn sách thú vị và thêm vào đây nhé!
        </Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/search')}
          sx={{ bgcolor: '#1e3a8a' }}
        >
          Tiếp tục tìm sách
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={800} color="#1e3a8a" mb={4}>
        Xác nhận mượn sách
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <TableContainer
            component={Paper}
            elevation={2}
            sx={{ borderRadius: 2 }}
          >
            <Table>
              <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                <TableRow>
                  <TableCell>Sách</TableCell>
                  <TableCell>Mã vạch (Copy)</TableCell>
                  <TableCell align="right">Xóa</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cartItems.map((item) => (
                  <TableRow key={item.copyId} hover>
                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                      >
                        <img
                          src={
                            getImageUrl(item.image) ||
                            'https://via.placeholder.com/50'
                          }
                          alt={item.title}
                          style={{
                            width: 50,
                            height: 75,
                            objectFit: 'cover',
                            borderRadius: 4
                          }}
                        />
                        <Typography variant="subtitle2" fontWeight={600}>
                          {item.title}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{ fontFamily: 'monospace', color: 'text.secondary' }}
                    >
                      {item.barcode}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        color="error"
                        onClick={() => removeFromCart(item.copyId)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card
            elevation={3}
            sx={{ borderRadius: 2, position: 'sticky', top: 100 }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Thông tin phiếu mượn
              </Typography>

              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Người mượn:
                </Typography>
                <Typography variant="subtitle1" fontWeight={600}>
                  {user?.full_name}
                </Typography>
              </Box>

              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Số lượng sách:
                </Typography>
                <Typography
                  variant="subtitle1"
                  fontWeight={600}
                  color="#1e3a8a"
                >
                  {cartItems.length} cuốn
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <TextField
                label="Ghi chú (Tuỳ chọn)"
                multiline
                rows={3}
                fullWidth
                placeholder="Ví dụ: Mượn phục vụ đồ án..."
                {...register('note')}
                sx={{ mb: 3 }}
              />

              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<CheckIcon />}
                onClick={handleSubmit(onSubmit)}
                disabled={createLoanMutation.isLoading}
                sx={{ bgcolor: '#1e3a8a', py: 1.5 }}
              >
                {createLoanMutation.isLoading
                  ? 'Đang xử lý...'
                  : 'Gửi yêu cầu mượn'}
              </Button>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 2, textAlign: 'center' }}
              >
                * Yêu cầu sẽ được duyệt bởi thủ thư.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  )
}

export default CartPage
