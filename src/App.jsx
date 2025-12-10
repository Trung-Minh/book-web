// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import LoginPage from './features/auth/pages/LoginPage'
import BookListPage from './features/books/pages/BookListPage'
import BookDetailPage from './features/books/pages/BookDetailPage'
import BookDetailPageClient from './client/pages/BookDetailPage'
import ReaderListPage from './features/readers/pages/ReaderListPage'
import LibrarianListPage from './features/librarians/pages/LibrarianListPage'
import LoanListPage from './features/loans/pages/LoanListPage'
import DashboardPage from './features/dashboard/pages/DashboardPage'
import HomePage from './client/pages/HomePage'
import ClientLayout from './client/ClientLayout'
import RegisterPage from './features/auth/pages/RegisterPage'
import SearchPage from './client/pages/SearchPage'
import CartPage from './client/pages/CartPage'

// Component bảo vệ: Chỉ cho phép ADMIN hoặc LIBRARIAN
function RequireAdmin({ children }) {
  const userString = localStorage.getItem('lms_user')

  // 1. Chưa đăng nhập -> Đá về Login
  if (!userString) return <Navigate to="/login" replace />

  const user = JSON.parse(userString)

  // 2. Đã đăng nhập nhưng là READER
  if (user.role === 'READER') {
    localStorage.removeItem('lms_user')
    return <Navigate to="/login" replace />
  }

  // 3. Đúng quyền -> Cho vào
  return children
}

function App() {
  return (
    <Routes>
      <Route element={<ClientLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/books/:id" element={<BookDetailPageClient />} />
        <Route path="/cart" element={<CartPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Khu vực dành cho ADMIN & LIBRARIAN */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <MainLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<DashboardPage />} />

        <Route path="books">
          <Route index element={<BookListPage />} />
          <Route path=":id" element={<BookDetailPage />} />
        </Route>
        <Route path="readers">
          <Route index element={<ReaderListPage />} />
        </Route>
        <Route path="librarians">
          <Route index element={<LibrarianListPage />} />
        </Route>
        <Route path="loans" element={<LoanListPage />} />
      </Route>

      {/* Route bắt tất cả các đường dẫn sai */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

