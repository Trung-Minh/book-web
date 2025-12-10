import { Box, Button, Container, Grid, Paper, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, Login as LoginIcon } from '@mui/icons-material' // Import thêm icon cho sinh động

function HomePage() {
  const navigate = useNavigate()

  // Kiểm tra trạng thái đăng nhập
  const isLoggedIn = !!localStorage.getItem('lms_user')

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          py: 12,
          bgcolor: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                fontWeight={800}
                color="#0f172a"
                mb={2}
                sx={{ lineHeight: 1.2 }}
              >
                Khám phá tri thức <br />
                <Box component="span" color="#1e3a8a">
                  không giới hạn
                </Box>
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                mb={4}
                sx={{ fontWeight: 400 }}
              >
                Tra cứu hàng ngàn đầu sách, quản lý mượn trả tiện lợi ngay trên
                thiết bị của bạn.
              </Typography>

              <Button
                variant="contained"
                size="large"
                // Thay đổi icon dựa trên trạng thái
                startIcon={isLoggedIn ? <SearchIcon /> : <LoginIcon />}
                sx={{
                  bgcolor: '#1e3a8a',
                  px: 5,
                  py: 1.5,
                  borderRadius: 50,
                  fontSize: '1.1rem',
                  textTransform: 'none',
                  boxShadow: '0 4px 14px 0 rgba(30, 58, 138, 0.39)' // Thêm bóng đổ cho đẹp
                }}
                // Thay đổi hành động và nội dung nút
                onClick={() => navigate(isLoggedIn ? '/search' : '/login')}
              >
                {isLoggedIn ? 'Tra cứu ngay' : 'Đăng nhập ngay'}
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper
                elevation={10}
                sx={{
                  height: 400,
                  bgcolor: '#ffffff',
                  borderRadius: 4,
                  overflow: 'hidden',
                  backgroundImage:
                    'url(https://source.unsplash.com/random/800x600?library)',
                  backgroundSize: 'cover'
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  )
}

export default HomePage
