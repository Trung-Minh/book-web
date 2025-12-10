// src/features/loans/components/ReturnBooksDialog.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Typography,
  Checkbox,
  FormControlLabel,
  Box
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import loanApi from '../../../api/loanApi'
import librarianApi from '../../../api/librarianApi'

const CONDITION_OPTIONS = [
  { value: 'GOOD', label: 'Tốt' },
  { value: 'DAMAGED', label: 'Hư hỏng' },
  { value: 'LOST', label: 'Mất sách' }
]

function ReturnBooksDialog({ open, onClose, loanId }) {
  const queryClient = useQueryClient()

  // chi tiết phiếu mượn
  const { data: loanRes, isLoading } = useQuery({
    queryKey: ['loan-detail', loanId],
    queryFn: () => loanApi.getDetail(loanId),
    enabled: open && !!loanId
  })

  const loan = loanRes?.data ?? loanRes
  const items = loan?.items || []

  const pendingItems = loan?.items?.filter((i) => !i.is_returned) || []

  // chọn nhân viên xử lý
  const { data: staffRes } = useQuery({
    queryKey: ['librarian-options'],
    queryFn: () =>
      librarianApi.getList({
        page: 1,
        limit: 100
      }),
    staleTime: 60_000
  })

  const staffOptions = staffRes?.data || staffRes?.librarians || []
  const [staffId, setStaffId] = useState('')

  // state cho từng sách chưa trả
  const [rowState, setRowState] = useState({})

  useEffect(() => {
    if (!open || !loan) return

    const notReturned = loan.items?.filter((i) => !i.is_returned) || []

    const init = {}
    notReturned.forEach((item) => {
      init[item.book_copy_id] = {
        checked: false,
        condition: 'GOOD',
        penalty: 0
      }
    })

    setRowState(init)
    setStaffId('')
  }, [open, loanId])

  const mutation = useMutation({
    mutationFn: (payload) => loanApi.returnBooks(loanId, payload),
    onSuccess: () => {
      toast.success('Trả sách thành công')
      queryClient.invalidateQueries(['loans'])
      queryClient.invalidateQueries(['loan-detail', loanId])
      onClose()
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Không thể cập nhật trả sách')
    }
  })

  const handleChangeItem = (id, patch) => {
    setRowState((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch }
    }))
  }

  const handleSubmit = () => {
    if (!staffId) {
      toast.error('Vui lòng chọn nhân viên xử lý')
      return
    }

    const selected = pendingItems
      .filter((item) => rowState[item.book_copy_id]?.checked)
      .map((item) => {
        const s = rowState[item.book_copy_id]
        return {
          book_copy_id: item.book_copy_id,
          condition: s.condition || 'GOOD',
          staff_id: staffId,
          penalty_amount: Number(s.penalty) || 0
        }
      })

    if (!selected.length) {
      toast.error('Hãy chọn ít nhất một sách để trả')
      return
    }

    mutation.mutate({ return_details: selected })
  }

  const handleClose = () => {
    if (!mutation.isLoading) onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Trả sách cho phiếu mượn</DialogTitle>
      <DialogContent dividers>
        {loan && (
          <Typography variant="body2" sx={{ mb: 2 }}>
            Phiếu: <strong>{loan.loan_code}</strong> – Độc giả:{' '}
            <strong>{loan.reader?.name}</strong>
          </Typography>
        )}

        {/* chọn nhân viên */}
        <TextField
          select
          label="Nhân viên xử lý"
          fullWidth
          sx={{ mb: 2 }}
          value={staffId}
          onChange={(e) => setStaffId(e.target.value)}
        >
          {staffOptions.map((s) => (
            <MenuItem key={s._id} value={s.user_id}>
              {s.full_name}
            </MenuItem>
          ))}
        </TextField>

        {isLoading && <Typography>Đang tải dữ liệu phiếu mượn...</Typography>}

        {!isLoading && pendingItems.length === 0 && (
          <Typography>Tất cả sách trong phiếu này đã được trả.</Typography>
        )}

        {!isLoading && pendingItems.length > 0 && (
          <Stack spacing={2}>
            {pendingItems.map((item) => {
              const state = rowState[item.book_copy_id] || {}
              return (
                <Box
                  key={item.book_copy_id}
                  sx={{
                    border: '1px solid #e5e7eb',
                    borderRadius: 2,
                    p: 1.5
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.checked || false}
                        onChange={(e) =>
                          handleChangeItem(item.book_copy_id, {
                            checked: e.target.checked
                          })
                        }
                      />
                    }
                    label={
                      <Box>
                        <Typography fontWeight={600}>
                          {item.title} ({item.barcode})
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID bản sao: {item.book_copy_id}
                        </Typography>
                      </Box>
                    }
                  />

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ mt: 1 }}
                  >
                    <TextField
                      select
                      label="Tình trạng khi trả"
                      sx={{ minWidth: 160 }}
                      value={state.condition || 'GOOD'}
                      onChange={(e) =>
                        handleChangeItem(item.book_copy_id, {
                          condition: e.target.value
                        })
                      }
                    >
                      {CONDITION_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      label="Tiền phạt (nếu có)"
                      type="number"
                      sx={{ minWidth: 160 }}
                      value={state.penalty ?? 0}
                      onChange={(e) =>
                        handleChangeItem(item.book_copy_id, {
                          penalty: e.target.value
                        })
                      }
                    />
                  </Stack>
                </Box>
              )
            })}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isLoading}>
          Hủy
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={mutation.isLoading || isLoading}
        >
          Xác nhận trả
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ReturnBooksDialog
