// src/components/layout/MainLayout.jsx
import { useState } from 'react'
import { Box, Container } from '@mui/material'
import { Outlet } from 'react-router-dom'
import HeaderBar from './HeaderBar'
import Sidebar from './Sidebar'

function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default'
      }}
    >
      <HeaderBar onToggleSidebar={() => setMobileOpen(!mobileOpen)} />

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: 10,
          pb: 4,

          display: 'flex',
          justifyContent: 'center',

          transition: 'margin 0.2s ease-out'
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: '1400px',
            px: { xs: 2, md: 4 }
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}

export default MainLayout
