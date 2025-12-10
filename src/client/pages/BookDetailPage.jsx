import { useQuery } from '@tanstack/react-query'
import {
  Container,
  Grid,
  Card,
  CardMedia,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Divider,
  Alert,
  Stack
} from '@mui/material'
import { AddShoppingCart as AddCartIcon } from '@mui/icons-material'
import { toast } from 'react-toastify'
import bookApi from '../../api/bookApi'
import { useCart } from '../../context/CartContext'
import { useParams, useNavigate } from 'react-router-dom'
import { NotificationsActive as NotifyIcon } from '@mui/icons-material'
import statisticApi from '../../api/statisticApi'
import { useMutation } from '@tanstack/react-query'
import { Check as CheckIcon } from '@mui/icons-material'

// Helper lấy ảnh (bạn có thể import từ file utils nếu đã tách)
const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http')) return imagePath
  const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '')
  return `${baseUrl}${imagePath}`
}

function BookDetailPage() {
  const { id } = useParams() // Lấy ID sách từ URL
  const navigate = useNavigate()
  const { addToCart, cartItems } = useCart()

  // 1. API Lấy thông tin sách
  const { data: bookRes, isLoading: isLoadingBook } = useQuery({
    queryKey: ['book-detail-client', id],
    queryFn: () => bookApi.getDetail(id)
  })

  const interestMutation = useMutation({
    mutationFn: () => statisticApi.logInterest(book._id),
    onSuccess: () => {
      toast.success('Đã ghi nhận! Chúng tôi sẽ thông báo khi có sách.')
    },
    onError: () => {
      toast.error('Có lỗi xảy ra, vui lòng thử lại.')
    }
  })

  const handleRegisterInterest = () => {
    // Check login
    const userString = localStorage.getItem('lms_user')
    if (!userString) {
      toast.info('Vui lòng đăng nhập để đăng ký nhận tin!')
      navigate('/login')
      return
    }

    interestMutation.mutate()
  }

  // 2. API Lấy danh sách bản sao
  const { data: copiesRes, isLoading: isLoadingCopies } = useQuery({
    queryKey: ['book-copies-client', id],
    queryFn: () => bookApi.getCopiesByBook(id)
  })

  const book = bookRes?.data
  const copies = copiesRes?.data || []

  const handleAddToCart = (copy) => {
    // Bước 1: Kiểm tra xem đã đăng nhập chưa?
    const userString = localStorage.getItem('lms_user')

    if (!userString) {
      toast.info('Vui lòng đăng nhập để mượn sách!')
      navigate('/login')
      return
    }

    // Bước 2: Nếu đã đăng nhập thì cho thêm vào giỏ
    addToCart(book, copy)
  }

  if (isLoadingBook || isLoadingCopies) {
    return <Box sx={{ p: 4, textAlign: 'center' }}>Đang tải dữ liệu...</Box>
  }

  if (!book) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        Không tìm thấy thông tin sách
      </Box>
    )
  }

  const isOutOfStock = book.inventory?.available_copies === 0

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* --- PHẦN 1: THÔNG TIN CHI TIẾT SÁCH --- */}
      <Card
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          mb: 6,
          overflow: 'visible',
          boxShadow: 3
        }}
      >
        <CardMedia
          component="img"
          sx={{
            width: { xs: '100%', md: 300 },
            height: 450,
            objectFit: 'contain', // Hiển thị trọn vẹn bìa sách
            bgcolor: '#f8fafc',
            borderRadius: { md: '4px 0 0 4px' }
          }}
          image={
            getImageUrl(book.image) ||
            'https://via.placeholder.com/300x450?text=No+Image'
          }
          alt={book.title}
        />
        <Box
          sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, p: 4 }}
        >
          <Typography
            component="div"
            variant="h4"
            fontWeight={800}
            gutterBottom
            color="#1e3a8a"
          >
            {book.title}
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            gutterBottom
            sx={{ fontStyle: 'italic' }}
          >
            Tác giả: {book.authors?.map((a) => a.name).join(', ')}
          </Typography>

          <Stack direction="row" spacing={1} mb={3} mt={1}>
            <Chip
              label={book.category?.name}
              color="primary"
              variant="filled"
              sx={{ bgcolor: '#1e3a8a' }}
            />
            <Chip
              label={`Năm XB: ${book.publication_year}`}
              variant="outlined"
            />
            <Chip label={book.publisher} variant="outlined" />
          </Stack>

          {isOutOfStock && (
            <Alert
              severity="warning"
              sx={{ mt: 2, alignItems: 'center' }}
              action={
                <Button
                  color="warning"
                  variant="contained"
                  size="small"
                  startIcon={<NotifyIcon />}
                  onClick={handleRegisterInterest}
                  disabled={interestMutation.isLoading}
                >
                  Báo khi có sách
                </Button>
              }
            >
              Hiện tại sách này đã hết bản sao trong kho.
            </Alert>
          )}

          <Typography
            variant="body1"
            paragraph
            sx={{ mt: 2, color: 'text.primary', lineHeight: 1.8 }}
          >
            {book.description || 'Chưa có mô tả chi tiết cho cuốn sách này.'}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Box>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Thông tin mượn:
            </Typography>
            <ul style={{ margin: 0, paddingLeft: 20, color: '#475569' }}>
              <li>
                Thời hạn mượn tối đa:{' '}
                <b>{book.lending_policy?.max_days} ngày</b>
              </li>
              <li>
                Số lần gia hạn: <b>{book.lending_policy?.max_renewals} lần</b>
              </li>
              <li>
                Được phép mượn về nhà:{' '}
                <b>{book.lending_policy?.allow_home_loan ? 'Có' : 'Không'}</b>
              </li>
            </ul>
          </Box>
        </Box>
      </Card>

      {/* --- PHẦN 2: DANH SÁCH BẢN SAO (TABLE) --- */}
      <Typography variant="h5" fontWeight={700} mb={3} color="#1e3a8a">
        Danh sách bản sao trong kho
      </Typography>

      {copies.length === 0 ? (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Hiện chưa có bản sao nào được nhập vào kho.
        </Alert>
      ) : (
        <TableContainer
          component={Paper}
          elevation={2}
          sx={{ borderRadius: 2 }}
        >
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: '#f1f5f9' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Mã vạch</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Vị trí</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Đăng ký mượn
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {copies.map((copy) => {
                const isAvailable = copy.status === 'AVAILABLE'

                // Kiểm tra xem cuốn này đã có trong giỏ chưa
                const isInCart = cartItems.some(
                  (item) => item.copyId === copy._id
                )

                return (
                  <TableRow key={copy._id} hover>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        color: '#1e3a8a',
                        fontFamily: 'monospace'
                      }}
                    >
                      {copy.barcode}
                    </TableCell>
                    <TableCell>{copy.location}</TableCell>
                    <TableCell>
                      <Chip
                        label={isAvailable ? 'Sẵn sàng' : copy.status}
                        color={isAvailable ? 'success' : 'default'}
                        size="small"
                        variant={isAvailable ? 'filled' : 'outlined'}
                      />
                    </TableCell>

                    {/* --- NÚT HÀNH ĐỘNG DUY NHẤT --- */}
                    <TableCell align="right">
                      <Button
                        variant="contained"
                        size="small"
                        // Đổi icon: Nếu đã thêm thì hiện dấu tích, chưa thì hiện xe đẩy
                        startIcon={isInCart ? <CheckIcon /> : <AddCartIcon />}
                        // Disable nếu: Không sẵn sàng HOẶC Đã thêm
                        disabled={!isAvailable || isInCart}
                        onClick={() => handleAddToCart(copy)}
                        sx={{
                          // Đổi màu nền: Xanh lá nếu đã thêm, Xanh dương nếu chưa
                          bgcolor: isInCart
                            ? 'success.main'
                            : isAvailable
                            ? '#1e3a8a'
                            : 'grey.400',
                          textTransform: 'none',
                          fontWeight: 600,
                          px: 2,
                          minWidth: 140, // Đặt chiều rộng tối thiểu để nút không bị co giãn

                          // Style riêng cho trạng thái Disabled (để chữ Đã thêm vẫn nổi bật)
                          '&.Mui-disabled': {
                            bgcolor: isInCart
                              ? '#4caf50'
                              : 'rgba(0, 0, 0, 0.12)',
                            color: isInCart ? '#fff' : 'rgba(0, 0, 0, 0.26)'
                          }
                        }}
                      >
                        {isInCart
                          ? 'Đã thêm'
                          : isAvailable
                          ? 'Thêm vào giỏ'
                          : 'Không khả dụng'}
                      </Button>
                    </TableCell>
                    {/* ------------------------------- */}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  )
}

export default BookDetailPage
