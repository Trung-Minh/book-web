// src/features/books/pages/BookListPage.jsx
import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'

import bookApi from '~/api/bookApi'

function BookListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [openDialog, setOpenDialog] = useState(false)

  // Call API /books
  const { data, isLoading } = useQuery({
    queryKey: ['books', { page, pageSize, search }],
    queryFn: () =>
      bookApi.getList({
        page: page + 1,
        limit: pageSize,
        search: search || undefined
      }),
    keepPreviousData: true
  })

  const rows = useMemo(() => {
    // tuỳ struct, ví dụ data?.data.items
    return data?.data?.items || []
  }, [data])

  const rowCount = data?.data?.total || 0

  const columns = [
    {
      field: 'cover',
      headerName: 'Ảnh',
      width: 80,
      sortable: false,
      renderCell: (params) => {
        const url = params.row.cover || params.row.image
        if (!url) return null
        return (
          <img
            src={url}
            alt={params.row.title}
            style={{
              width: 40,
              height: 60,
              objectFit: 'cover',
              borderRadius: 4
            }}
          />
        )
      }
    },
    {
      field: 'title',
      headerName: 'Tiêu đề',
      flex: 1.2,
      minWidth: 180
    },
    {
      field: 'authors',
      headerName: 'Tác giả',
      flex: 1,
      valueGetter: (params) => {
        const authors = params.row.authors
        if (Array.isArray(authors)) {
          return authors.map((a) => a.name || a).join(', ')
        }
        return authors || ''
      }
    },
    {
      field: 'category',
      headerName: 'Thể loại',
      width: 140,
      valueGetter: (params) =>
        params.row.category?.name || params.row.category || ''
    },
    {
      field: 'inventory',
      headerName: 'Tồn kho',
      width: 130,
      valueGetter: (params) => {
        const inv = params.row.inventory || {}
        const total = inv.total_copies ?? inv.total ?? 0
        const available = inv.available_copies ?? inv.available ?? 0
        return `${available}/${total}`
      }
    },
    {
      field: 'actions',
      headerName: 'Hành động',
      width: 130,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          onClick={() => navigate(`/books/${params.row._id}`)}
        >
          Xem chi tiết
        </Button>
      )
    }
  ]

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Typography variant="h5" fontWeight={600}>
          Quản lý Sách
        </Typography>

        <Stack direction="row" spacing={2}>
          <TextField
            size="small"
            placeholder="Tìm theo tên sách, tác giả..."
            InputProps={{
              startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1 }} />
            }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            sx={{ minWidth: 260, backgroundColor: '#fff' }}
          />

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Thêm sách mới
          </Button>
        </Stack>
      </Stack>

      <Box
        sx={{
          height: 560,
          backgroundColor: '#fff',
          borderRadius: 2,
          '& .MuiDataGrid-root': { border: 'none' }
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row._id}
          loading={isLoading}
          paginationMode="server"
          rowCount={rowCount}
          page={page}
          pageSize={pageSize}
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newPageSize) => {
            setPageSize(newPageSize)
            setPage(0)
          }}
          rowsPerPageOptions={[5, 10, 20, 50]}
        />
      </Box>

      <BookFormDialog open={openDialog} onClose={() => setOpenDialog(false)} />
    </Box>
  )
}

export default BookListPage
