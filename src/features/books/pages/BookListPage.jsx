// src/features/books/pages/BookListPage.jsx
import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { DataGrid, GridPagination } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import bookApi from '../../../api/bookApi'
import BookFormDialog from '../components/BookFormDialog'
import EditBookDialog from '../components/EditBookDialog'

function BookListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [openDialog, setOpenDialog] = useState(false)

  // Pagination
  const [page, setPage] = useState(0) // DataGrid dùng 0-based
  const [pageSize, setPageSize] = useState(10)

  // Search + debounce
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Id sách đang chờ xác nhận xóa
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const { data, isLoading } = useQuery({
    queryKey: ['books', page, pageSize, debouncedSearch],
    queryFn: () =>
      bookApi.getList({
        page: page + 1, // BE dùng 1-based
        limit: pageSize,
        search: debouncedSearch || undefined
      }),
    keepPreviousData: true,
    staleTime: 5000,

    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false
  })

  const rows = useMemo(() => data?.data || [], [data])
  const rowCount = data?.pagination?.total_items ?? 0

  const deleteMutation = useMutation({
    mutationFn: (id) => bookApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa sách')
      queryClient.invalidateQueries(['books'])
    },
    onError: (err) => {
      const message =
        err?.response?.data?.message || 'Xóa sách thất bại, vui lòng thử lại'
      toast.error(message)
    }
  })

  const handleConfirmDelete = () => {
    if (!deleteId) return
    deleteMutation.mutate(deleteId)
    setDeleteId(null)
  }

  const handleCloseDeleteDialog = () => {
    setDeleteId(null)
  }

  const handleDeleteClick = (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sách này?')) return

    bookApi
      .delete(id)
      .then(() => {
        toast.success('Đã xóa sách')
        queryClient.invalidateQueries(['books'])
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Không thể xóa sách')
      })
  }

  const [editOpen, setEditOpen] = useState(false)
  const [selectedBookId, setSelectedBookId] = useState(null)

  const openEdit = (id) => {
    setSelectedBookId(id)
    setEditOpen(true)
  }

  const columns = [
    {
      field: 'title',
      headerName: 'Tiêu đề',
      headerAlign: 'center',
      flex: 1.5,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <Typography
            variant="body2"
            sx={{
              color: 'primary.main',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
            onClick={() => navigate(`/admin/books/${params.row._id}`)}
          >
            {params.value}
          </Typography>
        </Box>
      )
    },
    {
      field: 'authors',
      headerName: 'Tác giả',
      headerAlign: 'center',
      flex: 1,
      renderCell: (params) => {
        const list = params.row?.authors || []
        if (!Array.isArray(list) || list.length === 0) return ''
        return list
          .map((a) => a?.name || '')
          .filter(Boolean)
          .join(', ')
      }
    },
    {
      field: 'category',
      headerName: 'Thể loại',
      headerAlign: 'center',
      width: 160,
      renderCell: (params) => params.row?.category?.name || ''
    },
    {
      field: 'inventory',
      headerName: 'Tồn kho',
      headerAlign: 'center',
      align: 'center',
      width: 130,
      renderCell: (params) => {
        const inv = params.row?.inventory
        const total = inv?.total_copies ?? 0
        const avail = inv?.available_copies ?? 0
        return `${avail}/${total}`
      }
    },
    {
      field: 'actions',
      headerName: 'Hành động',
      headerAlign: 'center',
      align: 'center',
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
              onClick={() => openEdit(params.row._id)}
            >
              Sửa
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => handleDeleteClick(params.row._id)}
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
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Quản lý Sách
          </Typography>
          <Typography sx={{ pt: 1 }} variant="body2" color="text.secondary">
            Danh sách đầu sách trong thư viện.
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <TextField
            placeholder="Tìm theo tên, tác giả..."
            size="small"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: 260 }}
          />

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Thêm sách
          </Button>
        </Stack>
      </Stack>

      {/* TABLE */}
      <Box sx={{ width: '100%', mt: 2 }}>
        <Paper sx={{ width: '100%', height: 560 }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={isLoading}
            getRowId={(row) => row._id}
            pageSizeOptions={[10, 20, 50, 100]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10, page: 0 } }
            }}
          />
        </Paper>
      </Box>

      {/* Modal thêm sách */}
      <BookFormDialog open={openDialog} onClose={() => setOpenDialog(false)} />

      {/* Dialog xác nhận xóa */}
      <Dialog
        open={Boolean(deleteId)}
        onClose={handleCloseDeleteDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa đầu sách này? Hành động này không thể hoàn
            tác.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Hủy</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
            disabled={deleteMutation.isLoading}
          >
            {deleteMutation.isLoading ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogActions>
      </Dialog>

      <EditBookDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        bookId={selectedBookId}
      />
    </Box>
  )
}

export default BookListPage
