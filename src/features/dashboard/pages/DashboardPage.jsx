// src/features/dashboard/pages/DashboardPage.jsx
import {
  Box,
  Grid,
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Divider
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import ReportProblemIcon from '@mui/icons-material/ReportProblem'
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks'

import statisticApi from '../../../api/statisticApi'

/* ====== Small stat card trên đầu – phong cách minimal ====== */
function StatCard({ icon, label, value, sub }) {
  const Icon = icon
  return (
    <Paper
      sx={{
        p: 2,
        borderRadius: 2.5,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
        border: '1px solid #e5e7eb',
        backgroundColor: '#ffffff'
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '999px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(59,130,246,0.08)'
        }}
      >
        <Icon sx={{ fontSize: 22, color: 'primary.main' }} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
          color="text.secondary"
        >
          {label}
        </Typography>
        <Typography variant="h6" fontWeight={700}>
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary">
            {sub}
          </Typography>
        )}
      </Box>
    </Paper>
  )
}

function DashboardPage() {
  // ===== GỌI API =====
  const { data: topBorrowedRes, isLoading: loadingBorrowed } = useQuery({
    queryKey: ['statistics', 'top-borrowed'],
    queryFn: () => statisticApi.getTopBorrowed({ limit: 5 })
  })

  const { data: unmetRes, isLoading: loadingUnmet } = useQuery({
    queryKey: ['statistics', 'unmet-demand'],
    queryFn: () => statisticApi.getUnmetDemand({ limit: 5 })
  })

  const topBorrowed = topBorrowedRes?.data || []
  const unmetDemand = unmetRes?.data || []

  const mostBorrowed = topBorrowed[0]
  const totalBorrowCount = topBorrowed.reduce(
    (sum, b) => sum + (b.borrow_count || 0),
    0
  )
  const totalUnmet = unmetDemand.reduce(
    (sum, b) => sum + (b.fail_count || 0),
    0
  )

  return (
    <Box sx={{ pb: 3 }}>
      {/* HEADER */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Tổng quan thư viện
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Nhìn nhanh sách hot, sách “cháy hàng” và tình hình mượn trả.
        </Typography>
      </Box>

      {/* DÒNG STAT CARD TRÊN ĐẦU */}
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={12} md={4}>
          <StatCard
            icon={LibraryBooksIcon}
            label="Tổng lượt mượn trong Top"
            value={totalBorrowCount || '—'}
            sub="Tính trên các sách trong bảng Top mượn nhiều."
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            icon={TrendingUpIcon}
            label="Sách được mượn nhiều nhất"
            value={mostBorrowed?.title || 'Chưa có dữ liệu'}
            sub={
              mostBorrowed
                ? `Lượt mượn: ${mostBorrowed.borrow_count}`
                : undefined
            }
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            icon={ReportProblemIcon}
            label="Lần mượn không đáp ứng"
            value={totalUnmet || 0}
            sub="Số lần độc giả yêu cầu nhưng thư viện không đủ bản sao."
          />
        </Grid>
      </Grid>

      {/* HAI BẢNG CHÍNH */}
      <Grid container spacing={3}>
        {/* TOP BORROWED */}
        <Grid item xs={12} md={7}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              boxShadow: '0 10px 30px rgba(15,23,42,0.08)',
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff'
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Sách được mượn nhiều nhất
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Top 5 đầu sách có số lượt mượn cao nhất.
                </Typography>
              </Box>
              <Chip label="Top 5" size="small" color="primary" />
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={56} align="center">
                    #
                  </TableCell>
                  <TableCell>Tiêu đề</TableCell>
                  <TableCell width="30%">Tác giả</TableCell>
                  <TableCell align="right" width={110}>
                    Lượt mượn
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingBorrowed && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                )}

                {!loadingBorrowed && topBorrowed.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Chưa có dữ liệu thống kê.
                    </TableCell>
                  </TableRow>
                )}

                {!loadingBorrowed &&
                  topBorrowed.map((book, idx) => (
                    <TableRow
                      key={book._id}
                      sx={{
                        '&:hover': {
                          backgroundColor: '#f9fafb'
                        }
                      }}
                    >
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={600}>
                          {idx + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {book.title}
                        </Typography>
                        {book.isbn && (
                          <Typography variant="caption" color="text.secondary">
                            ISBN: {book.isbn}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {Array.isArray(book.authors) &&
                          book.authors.length > 0
                            ? book.authors.map((a) => a.name).join(', ')
                            : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={book.borrow_count}
                          size="small"
                          color="primary"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        {/* UNMET DEMAND */}
        <Grid item xs={12} md={5}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              boxShadow: '0 10px 30px rgba(15,23,42,0.08)',
              border: '1px solid #fee2e2',
              backgroundColor: '#fff'
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Sách có nhu cầu nhưng không đáp ứng
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Top 5 sách bị yêu cầu mượn nhưng thư viện không đủ bản sao.
                </Typography>
              </Box>
              <Chip label="Top 5" size="small" color="error" />
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={56} align="center">
                    #
                  </TableCell>
                  <TableCell>Tiêu đề</TableCell>
                  <TableCell align="right" width={110}>
                    Lần bị từ chối
                  </TableCell>
                  <TableCell align="right" width={110}>
                    Tồn kho
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingUnmet && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                )}

                {!loadingUnmet && unmetDemand.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Chưa ghi nhận nhu cầu không được đáp ứng.
                    </TableCell>
                  </TableRow>
                )}

                {!loadingUnmet &&
                  unmetDemand.map((book, idx) => {
                    const inv = book.inventory || {}
                    const available = inv.available_copies ?? 0
                    const total = inv.total_copies ?? 0
                    const noStock = available === 0

                    return (
                      <TableRow
                        key={book._id}
                        sx={{
                          '&:hover': {
                            backgroundColor: '#fef2f2'
                          }
                        }}
                      >
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight={600}>
                            {idx + 1}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {book.title}
                          </Typography>
                          {book.isbn && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ISBN: {book.isbn}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={book.fail_count}
                            size="small"
                            color={noStock ? 'error' : 'warning'}
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {available}/{total}
                          </Typography>
                          {noStock && (
                            <Typography
                              variant="caption"
                              color="error"
                              sx={{ fontStyle: 'italic' }}
                            >
                              Hết sách
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default DashboardPage
