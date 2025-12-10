import { useState, useEffect } from 'react'
import {
  Box,
  Container,
  Grid,
  TextField,
  Typography,
  Card,
  CardContent,
  CardMedia,
  InputAdornment,
  Chip,
  Pagination,
  Stack,
  Button
} from '@mui/material'
import {
  Search as SearchIcon,
  FilterList as FilterIcon
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import bookApi from '../../api/bookApi'
import { useNavigate } from 'react-router-dom'

const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http')) return imagePath

  const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '')
  return `${baseUrl}${imagePath}`
}

// Hook custom debounce để không gọi API liên tục khi gõ
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}

function SearchPage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  // Debounce search term 500ms
  const debouncedSearch = useDebounce(searchTerm, 500)

  // Gọi API lấy sách
  const { data, isLoading } = useQuery({
    queryKey: ['public-books', debouncedSearch, page],
    queryFn: () =>
      bookApi.getList({
        search: debouncedSearch,
        page: page,
        limit: 12 // 12 cuốn mỗi trang
      }),
    keepPreviousData: true
  })

  const books = data?.data || []
  const totalPages = data?.pagination?.total_pages || 1

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* 1. Header Tìm kiếm */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight={700} mb={3} color="#1e3a8a">
          Tra Cứu Tài Liệu
        </Typography>

        <Box sx={{ maxWidth: 600, mx: 'auto', position: 'relative' }}>
          <TextField
            fullWidth
            placeholder="Nhập tên sách, tác giả hoặc ISBN..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setPage(1) // Reset về trang 1 khi tìm kiếm
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
              sx: { borderRadius: 50, bgcolor: 'white', px: 2 }
            }}
            variant="outlined"
          />
        </Box>
      </Box>

      {/* 2. Kết quả tìm kiếm */}
      {isLoading ? (
        <Typography textAlign="center">Đang tải dữ liệu...</Typography>
      ) : books.length > 0 ? (
        <>
          <Grid container spacing={3}>
            {books.map((book) => (
              <Grid item key={book._id} xs={12} sm={6} md={4} lg={3}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 },
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/books/${book._id}`)}
                >
                  {/* --- HIỂN THỊ ẢNH BÌA --- */}
                  {book.image ? (
                    <CardMedia
                      component="img"
                      height="240"
                      image={getImageUrl(book.image)}
                      alt={book.title}
                      sx={{ objectFit: 'contain', bgcolor: '#f8fafc' }}
                    />
                  ) : (
                    // Nếu không có ảnh -> Hiện khung xám placeholder
                    <Box
                      sx={{
                        height: 240,
                        bgcolor: '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#94a3b8'
                      }}
                    >
                      <LibraryBooksIcon sx={{ fontSize: 60 }} />
                    </Box>
                  )}
                  {/* ------------------------- */}

                  <CardContent sx={{ flexGrow: 1, p: 2 }}>
                    <Typography
                      gutterBottom
                      variant="h6"
                      component="div"
                      sx={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {book.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={1}>
                      {book.authors?.map((a) => a.name).join(', ')}
                    </Typography>

                    <Stack direction="row" spacing={1} mt={2}>
                      <Chip
                        label={book.category?.name}
                        size="small"
                        sx={{
                          bgcolor: '#e0f2fe',
                          color: '#0369a1',
                          fontSize: '0.75rem'
                        }}
                      />
                      {/* Hiển thị trạng thái kho */}
                      <Chip
                        label={
                          book.inventory?.available_copies > 0
                            ? 'Có sẵn'
                            : 'Hết sách'
                        }
                        size="small"
                        color={
                          book.inventory?.available_copies > 0
                            ? 'success'
                            : 'error'
                        }
                        variant="outlined"
                      />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* 3. Phân trang */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
              size="large"
            />
          </Box>
        </>
      ) : (
        <Box textAlign="center" py={10}>
          <Typography variant="h6" color="text.secondary">
            Không tìm thấy cuốn sách nào phù hợp.
          </Typography>
        </Box>
      )}
    </Container>
  )
}

// Icon placeholder (cần import)
import { LibraryBooks as LibraryBooksIcon } from '@mui/icons-material'

export default SearchPage
