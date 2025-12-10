// src/components/layout/HeaderBar.jsx
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Box
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutIcon from '@mui/icons-material/Logout'
import { useNavigate } from 'react-router-dom'

function HeaderBar({ onToggleSidebar }) {
  const navigate = useNavigate()

  const userString = localStorage.getItem('lms_user')
  const user = userString ? JSON.parse(userString) : {}

  const handleLogout = () => {
    localStorage.removeItem('lms_user')
    localStorage.removeItem('access_token')

    navigate('/', { replace: true })
  }

  return (
    <AppBar
      position="fixed"
      elevation={1}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: '#ffffff',
        color: 'text.primary'
      }}
    >
      <Toolbar>
        <IconButton
          edge="start"
          sx={{ mr: 2, display: { xs: 'inline-flex', md: 'none' } }}
          onClick={onToggleSidebar}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
          Library Admin Dashboard
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Hiển thị Avatar theo chữ cái đầu của tên */}
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
          </Avatar>

          {/* Hiển thị tên thật và Role */}
          <Box
            sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {user.full_name || 'Admin'}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block' }}
            >
              {user.role || 'LIBRARIAN'}
            </Typography>
          </Box>

          <IconButton onClick={handleLogout} color="error" title="Đăng xuất">
            <LogoutIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default HeaderBar
