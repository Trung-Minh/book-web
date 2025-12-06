// src/features/books/pages/BookListPage.jsx (tiếp bên dưới) hoặc tách ra components/BookFormDialog.jsx
import { toast } from 'react-toastify'

function BookFormDialog({ open, onClose }) {
  const { register, handleSubmit, reset } = useForm()
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: (payload) => bookApi.create(payload),
    onSuccess: () => {
      toast.success('Tạo sách mới thành công')
      queryClient.invalidateQueries(['books'])
      reset()
      onClose()
    }
  })

  const onSubmit = (values) => {
    // tuỳ schema, đây là ví dụ tối giản
    const payload = {
      title: values.title,
      description: values.description,
      publisher: values.publisher,
      isbn: values.isbn
    }
    createMutation.mutate(payload)
  }

  const handleClose = () => {
    if (!createMutation.isLoading) {
      onClose()
      reset()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Thêm sách mới</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Tiêu đề"
            fullWidth
            {...register('title', { required: true })}
          />
          <TextField label="ISBN" fullWidth {...register('isbn')} />
          <TextField
            label="Nhà xuất bản"
            fullWidth
            {...register('publisher')}
          />
          <TextField
            label="Mô tả"
            fullWidth
            multiline
            minRows={3}
            {...register('description')}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={createMutation.isLoading}>
          Hủy
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          disabled={createMutation.isLoading}
        >
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  )
}
