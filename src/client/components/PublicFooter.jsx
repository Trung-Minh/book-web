import {
  Box,
  Container,
  Typography,
  Link,
  Grid,
  Stack,
  IconButton
} from '@mui/material'
import {
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  Phone,
  Email,
  LocationOn
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

function PublicFooter() {
  const navigate = useNavigate()

  return (
    <Box
      component="footer"
      sx={{
        py: 6,
        bgcolor: '#f8fafc', // Màu nền nhẹ nhàng
        borderTop: '1px solid #e2e8f0',
        mt: 'auto'
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* CỘT 1: THÔNG TIN CHUNG */}
          <Grid item xs={12} md={4}>
            <Typography
              variant="h6"
              fontWeight={800}
              color="#1e3a8a"
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              LMS LIBRARY
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2, maxWidth: 300 }}
            >
              Hệ thống thư viện số hiện đại, giúp kết nối tri thức đến mọi người
              một cách nhanh chóng và thuận tiện nhất.
            </Typography>
            <Stack direction="row" spacing={1}>
              <IconButton size="small" color="primary">
                <Facebook />
              </IconButton>
              <IconButton size="small" color="primary">
                <Twitter />
              </IconButton>
              <IconButton size="small" color="primary">
                <Instagram />
              </IconButton>
              <IconButton size="small" color="primary">
                <LinkedIn />
              </IconButton>
            </Stack>
          </Grid>

          {/* CỘT 2: LIÊN KẾT NHANH */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              color="#0f172a"
              gutterBottom
            >
              Liên kết nhanh
            </Typography>
            <Stack spacing={1}>
              <Link
                component="button"
                variant="body2"
                color="text.secondary"
                onClick={() => navigate('/')}
                sx={{
                  textAlign: 'left',
                  textDecoration: 'none',
                  '&:hover': { color: '#1e3a8a' }
                }}
              >
                Trang chủ
              </Link>
              <Link
                component="button"
                variant="body2"
                color="text.secondary"
                onClick={() => navigate('/search')}
                sx={{
                  textAlign: 'left',
                  textDecoration: 'none',
                  '&:hover': { color: '#1e3a8a' }
                }}
              >
                Tra cứu sách
              </Link>
              <Link
                href="#"
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: '#1e3a8a' } }}
              >
                Điều khoản sử dụng
              </Link>
              <Link
                href="#"
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: '#1e3a8a' } }}
              >
                Chính sách bảo mật
              </Link>
            </Stack>
          </Grid>

          {/* CỘT 3: LIÊN HỆ */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              color="#0f172a"
              gutterBottom
            >
              Liên hệ
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <LocationOn fontSize="small" color="action" sx={{ mt: 0.3 }} />
                <Typography variant="body2" color="text.secondary">
                  Khu II, Đ. 3/2, P. Xuân Khánh, <br /> Q. Ninh Kiều, TP. Cần
                  Thơ
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Phone fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  (0292) 3832 663
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Email fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  dhct@ctu.edu.vn
                </Typography>
              </Box>
            </Stack>
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 1,
            pt: 3,
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center'
          }}
        >
          <Typography variant="caption" color="text.secondary">
            © 2025 Library Management System. Thiết kế và phát triển bởi Team
            LMS.
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}

export default PublicFooter
