import {
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  Chip
} from '@mui/material'
import { DataGrid, GridPagination } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import CheckCircleIcon from '@mui/icons-material/CheckCircle' // Icon duyệt
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify' // Nhớ import toast

import loanApi from '../../../api/loanApi'
import LoanFormDialog from '../components/LoanFormDialog'
import ReturnBooksDialog from '../components/ReturnBooksDialog'

// Helper render chip trạng thái
const renderStatusChip = (status) => {
  let color = 'default'
  switch (status) {
    case 'PENDING':
      color = 'info' // Màu xanh dương cho chờ duyệt
      break
    case 'ONGOING':
      color = 'warning'
      break
    case 'COMPLETED':
    case 'RETURNED':
      color = 'success'
      break
    case 'OVERDUE':
      color = 'error'
      break
    default:
      color = 'default'
  }
  return <Chip label={status} color={color} size="small" />
}

function LoanListPage() {
  const [openCreate, setOpenCreate] = useState(false)
  const [returnOpen, setReturnOpen] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState(null)

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const queryClient = useQueryClient() // Dùng để refresh list sau khi duyệt

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  // ======= FETCH LIST =======
  const { data, isLoading } = useQuery({
    queryKey: ['loans', page, pageSize, debouncedSearch],
    queryFn: () =>
      loanApi.getList({
        page: page + 1,
        limit: pageSize,
        search: debouncedSearch || undefined
      }),
    keepPreviousData: true,
    staleTime: 5000
  })

  // ======= APPROVE MUTATION (Duyệt phiếu) =======
  const approveMutation = useMutation({
    mutationFn: (id) => loanApi.approve(id), // Gọi API approve
    onSuccess: () => {
      toast.success('Đã duyệt phiếu mượn thành công!')
      queryClient.invalidateQueries(['loans']) // Refresh lại bảng
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Lỗi khi duyệt phiếu')
    }
  })

  const handleApprove = (id) => {
    if (window.confirm('Bạn có chắc muốn duyệt phiếu mượn này?')) {
      approveMutation.mutate(id)
    }
  }

  const rows = useMemo(() => {
    if (!data?.data || !Array.isArray(data.data)) return []

    return data.data.map((loan) => ({
      ...loan,
      reader_name: loan.reader?.name || '',
      total_books: Array.isArray(loan.items) ? loan.items.length : 0
    }))
  }, [data])

  const rowCount = data?.pagination?.total_items ?? data?.total ?? rows.length

  // ======= COLUMNS =======
  const columns = [
    {
      field: 'loan_code',
      headerName: 'Mã phiếu',
      width: 170,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'reader_name',
      headerName: 'Độc giả',
      flex: 1.5,
      headerAlign: 'center',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      )
    },
    {
      field: 'total_books',
      headerName: 'Số sách',
      width: 110,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'due_date',
      headerName: 'Hạn trả',
      width: 140,
      headerAlign: 'center',
      align: 'center',
      valueFormatter: (params) => {
        const value = params
        if (!value) return ''
        const d = new Date(value)
        if (Number.isNaN(d.getTime())) return ''
        return d.toLocaleDateString('vi-VN')
      }
    },
    {
      field: 'status',
      headerName: 'Trạng thái',
      width: 140,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => renderStatusChip(params.value)
    },
    {
      field: 'actions',
      headerName: 'Hành động',
      headerAlign: 'center',
      width: 200, // Tăng width lên chút
      sortable: false,
      renderCell: (params) => {
        const status = params.row?.status
        const isReturned = status === 'RETURNED'

        return (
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
              {/* NÚT DUYỆT (Chỉ hiện khi PENDING) */}
              {status === 'PENDING' && (
                <Button
                  variant="contained"
                  size="small"
                  color="info"
                  startIcon={<CheckCircleIcon />}
                  onClick={() => handleApprove(params.row._id)}
                  disabled={approveMutation.isLoading}
                >
                  Duyệt
                </Button>
              )}

              {/* NÚT TRẢ SÁCH (Chỉ hiện khi ONGOING) */}
              {status === 'ONGOING' && (
                <Button
                  variant="outlined"
                  size="small"
                  color="warning"
                  onClick={() => {
                    setSelectedLoan(params.row)
                    setReturnOpen(true)
                  }}
                >
                  Trả sách
                </Button>
              )}

              {/* ĐÃ TRẢ */}
              {isReturned && (
                <Typography variant="caption" color="text.secondary">
                  Đã hoàn tất
                </Typography>
              )}
            </Stack>
          </Box>
        )
      }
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
            Quản lý mượn / trả
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Danh sách phiếu mượn sách của thư viện.
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <TextField
            placeholder="Tìm theo mã phiếu, tên độc giả..."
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
            onClick={() => setOpenCreate(true)}
          >
            Tạo phiếu mượn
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

      {/* Dialogs */}
      <LoanFormDialog open={openCreate} onClose={() => setOpenCreate(false)} />

      <ReturnBooksDialog
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        loanId={selectedLoan?._id}
      />
    </Box>
  )
}

export default LoanListPage
