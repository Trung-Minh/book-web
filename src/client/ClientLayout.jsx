import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import PublicHeader from './components/PublicHeader'
import PublicFooter from './components/PublicFooter'

function ClientLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#f8fafc'
      }}
    >
      {/* Header luôn hiển thị */}
      <PublicHeader />

      {/* Nội dung trang thay đổi (Home, Search, Profile...) */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      {/* Footer luôn hiển thị */}
      <PublicFooter />
    </Box>
  )
}

export default ClientLayout
