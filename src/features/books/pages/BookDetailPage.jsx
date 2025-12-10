// src/features/books/pages/BookDetailPage.jsx
import {
  Box,
  Button,
  Typography,
  Breadcrumbs,
  Link as MuiLink,
  Paper,
  Stack,
  Chip,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { DataGrid } from '@mui/x-data-grid'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import bookApi from '../../../api/bookApi'
import AddBookCopyDialog from '../components/AddBookCopyDialog'
import EditCopyDialog from '../components/EditCopyDialog'
import bookCopyApi from '../../../api/bookCopyApi'
import { toast } from 'react-toastify'

const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http')) return imagePath

  const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '')
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`

  return `${baseUrl}${cleanPath}?t=${new Date().getTime()}`
}

function BookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(0)
  const [openAddCopy, setOpenAddCopy] = useState(false)
  const [editCopyOpen, setEditCopyOpen] = useState(false)
  const [selectedCopy, setSelectedCopy] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [copyToDelete, setCopyToDelete] = useState(null)

  const { data: bookRes, isLoading: loadingBook } = useQuery({
    queryKey: ['book-detail', id],
    queryFn: () => bookApi.getDetail(id)
  })

  const book = bookRes?.data ?? null

  const { data: copiesRes, isLoading: loadingCopies } = useQuery({
    queryKey: ['book-copies', id],
    queryFn: () =>
      bookApi.getCopiesByBook(id, {
        page: 1,
        limit: 200
      })
  })

  const deleteCopyMutation = useMutation({
    mutationFn: (copyId) => bookCopyApi.delete(copyId),
    onSuccess: () => {
      toast.success('Đã xóa bản sao')
      queryClient.invalidateQueries(['book-copies', id])
      setConfirmOpen(false)
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Không thể xóa bản sao')
    }
  })

  const copies = copiesRes?.data ?? []

  const statusColor = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'success'
      case 'BORROWED':
        return 'warning'
      case 'LOST':
        return 'error'
      default:
        return 'default'
    }
  }

  const copyColumns = [
    {
      field: 'barcode',
      headerName: 'Mã vạch',
      headerAlign: 'center',
      align: 'center',
      width: 160
    },
    {
      field: 'status',
      headerName: 'Trạng thái',
      headerAlign: 'center',
      align: 'center',
      width: 140,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%'
          }}
        >
          <Chip
            label={params.row.status}
            color={statusColor[params.row.status] || 'default'}
            size="small"
          />
        </Box>
      )
    },
    {
      field: 'location',
      headerName: 'Vị trí',
      headerAlign: 'center',
      align: 'center',
      width: 160
    },
    {
      field: 'imported_at',
      headerName: 'Ngày nhập',
      headerAlign: 'center',
      align: 'center',
      width: 160,
      valueFormatter: (params) => {
        if (!params) return ''

        const date = new Date(params)
        // kiểm tra timestamp chứ không phải object
        if (Number.isNaN(date.getTime())) return ''

        return date.toLocaleDateString('vi-VN')
      }
    },
    {
      field: 'note',
      headerName: 'Ghi chú',
      headerAlign: 'center',
      align: 'center',
      flex: 1
    },
    {
      field: 'actions',
      headerName: 'Hành động',
      headerAlign: 'center',
      width: 180,
      sortable: false,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%'
          }}
        >
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setSelectedCopy(params.row)
                setEditCopyOpen(true)
              }}
            >
              Sửa
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => {
                setCopyToDelete(params.row)
                setConfirmOpen(true)
              }}
            >
              Xóa
            </Button>
          </Stack>
        </Box>
      )
    }
  ]

  return (
    <Box>
      {/* ===================== BREADCRUMB ===================== */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink
          component={Link}
          underline="hover"
          color="inherit"
          to="/admin/books"
        >
          Sách
        </MuiLink>
        <Typography color="text.primary">Chi tiết sách</Typography>
      </Breadcrumbs>

      {/* ===================== BOOK INFO ===================== */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems="stretch"
      >
        <Paper sx={{ p: 3, flex: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            alignItems="flex-start"
          >
            {/* ẢNH BÌA BÊN TRÁI */}
            {book?.image && (
              <Box
                sx={{
                  width: 160,
                  flexShrink: 0
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    pt: '150%', // tỉ lệ 2:3
                    borderRadius: 2,
                    overflow: 'hidden',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.15)',
                    bgcolor: '#f3f4f6'
                  }}
                >
                  <Box
                    component="img"
                    src={getImageUrl(book.image)}
                    alt={book.title}
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </Box>
              </Box>
            )}

            {/* THÔNG TIN SÁCH BÊN PHẢI */}
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700} mb={1}>
                {loadingBook ? 'Đang tải...' : book?.title}
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={2}>
                {book?.isbn && `ISBN: ${book.isbn}`}
              </Typography>

              <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
                {Array.isArray(book?.authors) && book.authors.length > 0 && (
                  <Chip
                    label={book.authors.map((a) => a.name).join(', ')}
                    variant="outlined"
                    size="small"
                  />
                )}

                {book?.category?.name && (
                  <Chip
                    label={book.category.name}
                    color="primary"
                    size="small"
                  />
                )}
              </Stack>

              <Typography variant="subtitle2">Mô tả</Typography>
              <Typography variant="body2" color="text.secondary">
                {book?.description || 'Chưa có mô tả cho đầu sách này.'}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper sx={{ p: 3, flex: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Thống kê tồn kho
          </Typography>

          <Typography variant="h4" fontWeight={700}>
            {book?.inventory?.available_copies ?? 0}
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={1}>
            bản sao đang khả dụng
          </Typography>

          <Typography variant="body2">
            Tổng bản sao: <strong>{book?.inventory?.total_copies ?? 0}</strong>
          </Typography>
        </Paper>
      </Stack>

      {/* ===================== TABS ===================== */}
      <Paper sx={{ mt: 3, p: 0 }}>
        {/* HEADER (Tabs + Button) */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2, pt: 1 }}
        >
          {/* Tabs */}
          <Tab label="Kho sách (Book Copies)" />

          {/* NÚT THÊM BẢN SAO - chỉ hiện ở Tab 0 */}
          {tab === 0 && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddCopy(true)}
            >
              Thêm bản sao
            </Button>
          )}
        </Stack>

        {/* BODY của TAB */}
        {tab === 0 && (
          <Box sx={{ p: 2 }}>
            <Box sx={{ height: 420 }}>
              <DataGrid
                rows={copies}
                columns={copyColumns}
                getRowId={(row) => row._id}
                loading={loadingCopies}
                pageSizeOptions={[10, 20, 50, 100]}
                initialState={{
                  pagination: { paginationModel: { pageSize: 10, page: 0 } }
                }}
              />
            </Box>
          </Box>
        )}
      </Paper>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>

        <DialogContent dividers>
          Bạn có chắc chắn muốn xóa bản sao:
          <strong> {copyToDelete?.barcode}</strong>?
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Hủy</Button>

          <Button
            variant="contained"
            color="error"
            onClick={() => deleteCopyMutation.mutate(copyToDelete._id)}
            disabled={deleteCopyMutation.isLoading}
          >
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      <AddBookCopyDialog
        open={openAddCopy}
        onClose={() => setOpenAddCopy(false)}
        bookId={id}
      />

      <EditCopyDialog
        open={editCopyOpen}
        onClose={() => setEditCopyOpen(false)}
        copy={selectedCopy}
        bookId={book?._id}
      />
    </Box>
  )
}

export default BookDetailPage
