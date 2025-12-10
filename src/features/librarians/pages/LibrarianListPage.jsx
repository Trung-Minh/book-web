// src/features/librarians/pages/LibrarianListPage.jsx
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
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import librarianApi from '../../../api/librarianApi'
import userApi from '../../../api/userApi'
import LibrarianFormDialog from '../components/LibrarianFormDialog'
import EditLibrarianDialog from '../components/EditLibrarianDialog'

function LibrarianListPage() {
  const queryClient = useQueryClient()

  const [openDialog, setOpenDialog] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedLibrarian, setSelectedLibrarian] = useState(null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [librarianToDelete, setLibrarianToDelete] = useState(null)

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  // ===== FETCH LIST =====
  const { data, isLoading } = useQuery({
    queryKey: ['librarians', page, pageSize, debouncedSearch],
    queryFn: () =>
      librarianApi.getList({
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
    if (Array.isArray(data.data)) return data.data
    if (Array.isArray(data.librarians)) return data.librarians
    return []
  }, [data])

  const rowCount = data?.pagination?.total_items ?? data?.total ?? rows.length

  // ===== DELETE (xóa user giống Reader) =====
  const deleteMutation = useMutation({
    mutationFn: (lib) => {
      // Giả định mỗi librarian có field user_id
      if (!lib?.user_id) {
        throw new Error('Thiếu user_id để xóa account')
      }
      return userApi.delete(lib.user_id)
    },
    onSuccess: () => {
      toast.success('Đã xóa nhân viên')
      queryClient.invalidateQueries(['librarians'])
      setConfirmOpen(false)
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Không thể xóa nhân viên')
    }
  })

  // ===== COLUMNS =====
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
      field: 'address',
      headerName: 'Địa chỉ',
      flex: 1.3,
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
      field: 'phone',
      headerName: 'SĐT',
      width: 130,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'position',
      headerName: 'Chức vụ',
      width: 150,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'start_date',
      headerName: 'Ngày vào làm',
      width: 150,
      headerAlign: 'center',
      align: 'center',
      valueFormatter: (params) => {
        const v = params
        if (!v) return ''
        const d = new Date(v)
        if (Number.isNaN(d.getTime())) return ''
        return d.toLocaleDateString('vi-VN')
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
                setSelectedLibrarian(params.row)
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
                setLibrarianToDelete(params.row)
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
            Quản lý Nhân viên
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Danh sách thủ thư / nhân viên thư viện.
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <TextField
            placeholder="Tìm theo họ tên..."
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
            Thêm nhân viên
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

      {/* Dialog thêm */}
      <LibrarianFormDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
      />

      {/* Dialog sửa */}
      <EditLibrarianDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        librarian={selectedLibrarian}
      />

      {/* Dialog xác nhận xóa */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent dividers>
          Bạn có chắc chắn muốn xóa nhân viên{' '}
          <strong>{librarianToDelete?.full_name}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() =>
              librarianToDelete && deleteMutation.mutate(librarianToDelete)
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

export default LibrarianListPage
