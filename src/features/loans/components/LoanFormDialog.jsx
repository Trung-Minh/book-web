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
  Autocomplete
} from '@mui/material'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import readerApi from '../../../api/readerApi'
import librarianApi from '../../../api/librarianApi'
import bookCopyApi from '../../../api/bookCopyApi'
import loanApi from '../../../api/loanApi'
import { toast } from 'react-toastify'

function LoanFormDialog({ open, onClose }) {
  const queryClient = useQueryClient()

  const [readerId, setReaderId] = useState('')
  const [staffId, setStaffId] = useState('')
  const [selectedCopies, setSelectedCopies] = useState([])
  const [note, setNote] = useState('')

  // ===== FETCH READERS =====
  const { data: readerRes } = useQuery({
    queryKey: ['readers'],
    queryFn: () => readerApi.getList({ page: 1, limit: 100 }),
    enabled: open
  })

  const readers = readerRes?.data || []

  // ===== FETCH STAFF =====
  const { data: staffRes } = useQuery({
    queryKey: ['librarians'],
    queryFn: () => librarianApi.getList({ page: 1, limit: 100 }),
    enabled: open
  })

  const librarians = staffRes?.data || []

  // ===== FETCH BOOK COPIES =====
  const { data: copyRes } = useQuery({
    queryKey: ['bookCopies'],
    queryFn: () => bookCopyApi.getAvailableList({ page: 1, limit: 200 }),
    enabled: open
  })

  const copies = copyRes?.data || []

  // ===== CREATE MUTATION =====
  const mutation = useMutation({
    mutationFn: (body) => loanApi.create(body),
    onSuccess: () => {
      toast.success('Tạo phiếu mượn thành công')
      queryClient.invalidateQueries(['loans'])
      onClose()
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Không thể tạo phiếu mượn')
    }
  })

  const handleSubmit = () => {
    if (!readerId || !staffId || selectedCopies.length === 0) {
      toast.error('Vui lòng điền đầy đủ thông tin')
      return
    }

    mutation.mutate({
      reader_id: readerId,
      staff_id: staffId,
      items: selectedCopies.map((c) => c.book_copy_id),
      note
    })
  }

  const resetForm = () => {
    setReaderId('')
    setStaffId('')
    setSelectedCopies([])
    setNote('')
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Tạo phiếu mượn sách</DialogTitle>

      <DialogContent dividers>
        <TextField
          select
          label="Độc giả"
          fullWidth
          sx={{ mb: 2 }}
          value={readerId}
          onChange={(e) => setReaderId(e.target.value)}
        >
          {readers.map((r) => (
            <MenuItem key={r._id} value={r._id}>
              {r.full_name}
              {r.card?.card_number && ` — ${r.card.card_number}`}
            </MenuItem>
          ))}
        </TextField>

        {/* NHÂN VIÊN */}
        <TextField
          select
          label="Nhân viên"
          fullWidth
          sx={{ mb: 2 }}
          value={staffId}
          onChange={(e) => setStaffId(e.target.value)}
        >
          {librarians.map((s) => (
            <MenuItem key={s._id} value={s.user_id}>
              {s.full_name}
            </MenuItem>
          ))}
        </TextField>

        {/* CHỌN BẢN SAO SÁCH */}
        <Autocomplete
          multiple
          options={copies}
          getOptionLabel={(opt) =>
            `${opt.title} — ${opt.barcode} — ${opt.location}`
          }
          renderInput={(params) => (
            <TextField {...params} label="Chọn bản sao sách" />
          )}
          value={selectedCopies}
          onChange={(e, val) => setSelectedCopies(val)}
          sx={{ mb: 2 }}
        />

        {/* GHI CHÚ */}
        <TextField
          label="Ghi chú"
          fullWidth
          multiline
          minRows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Hủy</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LoanFormDialog
