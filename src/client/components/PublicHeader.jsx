// src/client/components/PublicHeader.jsx
import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Typography,
  Container,
  Tooltip,
  Badge
} from '@mui/material'
import {
  LibraryBooks as LogoIcon,
  Logout as LogoutIcon,
  Login as LoginIcon
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart as CartIcon } from '@mui/icons-material'
import { useCart } from '../../context/CartContext'

function PublicHeader() {
  const navigate = useNavigate()
  const { cartItems } = useCart()
  const userString = localStorage.getItem('lms_user')
  const user = userString ? JSON.parse(userString) : null

  const handleLogout = () => {
    localStorage.removeItem('lms_user')
    localStorage.removeItem('access_token')
    navigate('/')
    window.location.reload()
  }

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{ bgcolor: 'white', borderBottom: '1px solid #e0e0e0' }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          {/* LOGO + TÊN (Click vào tên mới về trang chủ) */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <LogoIcon sx={{ mr: 1, color: '#1e3a8a' }} />
            <Typography
              variant="h6"
              onClick={() => navigate('/')}
              sx={{
                fontWeight: 700,
                color: '#1e3a8a',
                cursor: 'pointer',
                userSelect: 'none',
                '&:hover': { opacity: 0.8 }
              }}
            >
              LMS LIBRARY
            </Typography>
          </Box>

          {/* MENU BÊN PHẢI (Gọn gàng) */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Nút Tra cứu sách (Ai cũng thấy) */}
            <Button
              color="inherit"
              onClick={() => navigate('/search')}
              sx={{
                fontSize: '1.1rem',
                fontWeight: 600,
                textTransform: 'none'
              }}
            >
              Tra cứu sách
            </Button>

            {user ? (
              // Đã đăng nhập: Avatar + Logout
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton color="inherit" onClick={() => navigate('/cart')}>
                  <Badge badgeContent={cartItems.length} color="error">
                    <CartIcon sx={{ color: '#1e3a8a' }} />
                  </Badge>
                </IconButton>
                <Tooltip title={user.full_name}>
                  <Avatar
                    sx={{
                      width: 35,
                      height: 35,
                      bgcolor: '#1e3a8a',
                      fontSize: '0.9rem',
                      cursor: 'pointer'
                    }}
                    // Có thể thêm onClick để vào trang cá nhân sau này
                  >
                    {user.full_name?.charAt(0).toUpperCase()}
                  </Avatar>
                </Tooltip>

                <Tooltip title="Đăng xuất">
                  <IconButton onClick={handleLogout} color="error" size="small">
                    <LogoutIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            ) : (
              // Chưa đăng nhập: Nút Login + Register
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="text" onClick={() => navigate('/login')}>
                  Đăng nhập
                </Button>
                <Button
                  variant="contained"
                  sx={{ bgcolor: '#1e3a8a' }}
                  onClick={() => navigate('/register')}
                >
                  Đăng ký
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default PublicHeader
