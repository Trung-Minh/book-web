// src/components/layout/Sidebar.jsx
import {
  Drawer,
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText
} from '@mui/material'
import { Link, useLocation } from 'react-router-dom'

const drawerWidth = 260

const menuItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Quản lý Sách', path: '/admin/books' },
  { label: 'Mượn / Trả', path: '/admin/loans' },
  { label: 'Độc giả', path: '/admin/readers' },
  { label: 'Nhân viên', path: '/admin/librarians' }
]

function Sidebar({ mobileOpen, onClose }) {
  const location = useLocation()

  const drawerContent = (
    <Box sx={{ p: 2 }}>
      <Typography
        variant="h6"
        sx={{ mb: 3, fontWeight: 800, letterSpacing: 0.5 }}
      >
        LMS Admin
      </Typography>

      <List sx={{ mt: 1 }}>
        {menuItems.map((item) => {
          const selected =
            item.path === '/admin'
              ? location.pathname === '/admin' ||
                location.pathname === '/admin/'
              : location.pathname.startsWith(item.path)

          return (
            <ListItemButton
              key={item.path}
              component={Link}
              to={item.path}
              selected={selected}
              sx={{
                mb: 0.5,
                borderRadius: 2
              }}
              onClick={onClose}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          )
        })}
      </List>
    </Box>
  )

  return (
    <>
      {/* Desktop */}
      <Drawer
        variant="permanent"
        open
        sx={{
          width: drawerWidth,
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: 'none',
            background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)',
            color: '#e5e7eb'
          }
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box'
          }
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  )
}

export default Sidebar
