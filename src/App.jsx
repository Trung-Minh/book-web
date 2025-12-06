// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import LoginPage from './features/auth/pages/LoginPage'
import BookListPage from './features/books/pages/BookListPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/" element={<MainLayout />}>
        {/* Dashboard placeholder */}
        <Route index element={<div>Dashboard</div>} />

        {/* Books */}
        <Route path="books" element={<BookListPage />} />
        {/* <Route path="books/:id" element={<BookDetailPage />} /> */}

        {/* Các module khác để sau */}
      </Route>

      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
