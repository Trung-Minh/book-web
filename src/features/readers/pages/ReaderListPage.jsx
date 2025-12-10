// src/features/readers/pages/ReaderListPage.jsx
import {
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { DataGrid, GridPagination } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import userApi from '../../../api/userApi'

import readerApi from '../../../api/readerApi'
import ReaderFormDialog from '../components/ReaderFormDialog'
import EditReaderDialog from '../components/EditReaderDialog'

const cardStatusColor = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'success'
    case 'LOCKED':
      return 'warning'
    case 'EXPIRED':
      return 'default'
    default:
      return 'default'
  }
}

function ReaderListPage() {
  const queryClient = useQueryClient()

  const [openDialog, setOpenDialog] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedReader, setSelectedReader] = useState(null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [readerToDelete, setReaderToDelete] = useState(null)

  // Pagination
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  // Search + debounce
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  // ======= FETCH LIST =======
  const { data, isLoading } = useQuery({
    queryKey: ['readers', page, pageSize, debouncedSearch],
    queryFn: () =>
      readerApi.getList({
        page: page + 1,
        limit: pageSize,
        search: debouncedSearch || undefined
      }),
    keepPreviousData: true,
    staleTime: 5000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false
  })

  const rows = useMemo(() => {
    if (!data) return []

    // Nếu API list readers đúng cấu trúc:
    if (Array.isArray(data.data)) {
      return data.data
    }

    // Nếu API trả về thứ khác → không dùng
    return []
  }, [data])

  const rowCount = data?.pagination?.total_items ?? data?.total ?? rows.length

  // ======= DELETE MUTATION =======
  const deleteMutation = useMutation({
    // nhận nguyên object reader, lấy user_id để gọi DELETE /users/:id
    mutationFn: (reader) => {
      if (!reader?.user_id) {
        return Promise.reject(new Error('Reader không có user_id'))
      }
      return userApi.delete(reader.user_id)
    },
    onSuccess: () => {
      toast.success('Đã xóa độc giả (và tài khoản user liên quan)')
      queryClient.invalidateQueries(['readers'])
      setConfirmOpen(false)
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || 'Không thể xóa độc giả / tài khoản user'
      )
    }
  })

  // ======= COLUMNS =======
  const columns = [
    {
      field: 'full_name',
      headerName: 'Họ và tên',
      flex: 1.5,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            height: '100%'
          }}
        >
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      )
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1.3,
      headerAlign: 'center'
    },
    {
      field: 'phone',
      headerName: 'SĐT',
      width: 130,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'dob',
      headerName: 'Ngày sinh',
      width: 130,
      headerAlign: 'center',
      align: 'center',
      valueFormatter: (params) => {
        if (!params) return ''
        const d = new Date(params)
        if (Number.isNaN(d.getTime())) return ''
        return d.toLocaleDateString('vi-VN')
      }
    },
    {
      field: 'card_status',
      headerName: 'Trạng thái thẻ',
      width: 150,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => {
        const status = params.row?.card?.status || 'UNKNOWN'

        const color =
          status === 'ACTIVE'
            ? 'success'
            : status === 'LOCKED'
            ? 'error'
            : status === 'EXPIRED'
            ? 'warning'
            : 'default'

        return <Chip label={status} color={color} size="small" />
      }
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
                setSelectedReader(params.row)
                setEditOpen(true)
              }}
            >
              Sửa
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => {
                setReaderToDelete(params.row)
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
      {/* HEADER */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Quản lý Độc giả
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Danh sách thẻ độc giả của thư viện.
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <TextField
            placeholder="Tìm theo tên, email, SĐT..."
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
            Thêm độc giả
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
            paginationMode="server"
            rowCount={rowCount}
            page={page}
            onPageChange={(newPage) => setPage(newPage)}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize)
              setPage(0)
            }}
            pageSizeOptions={[5, 10, 15, 50, 100]}
            slots={{ pagination: GridPagination }}
            slotProps={{
              pagination: { labelRowsPerPage: 'Số dòng:' }
            }}
            disableRowSelectionOnClick
          />
        </Paper>
      </Box>

      {/* Dialog thêm độc giả */}
      <ReaderFormDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
      />

      {/* Dialog sửa độc giả */}
      <EditReaderDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        reader={selectedReader}
      />

      {/* Dialog xác nhận xóa */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent dividers>
          Bạn có chắc chắn muốn xóa độc giả{' '}
          <strong>{readerToDelete?.full_name}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() =>
              readerToDelete && deleteMutation.mutate(readerToDelete)
            }
            disabled={deleteMutation.isLoading}
          >
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ReaderListPage
