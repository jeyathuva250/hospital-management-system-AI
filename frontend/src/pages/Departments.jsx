import React, { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Chip,
  TextField,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material'
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Business,
  Refresh,
} from '@mui/icons-material'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object().shape({
  name: yup.string().required('Department name is required').max(100, 'Name too long'),
  description: yup.string().required('Description is required'),
})

const Departments = () => {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDepartment, setSelectedDepartment] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  })

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/departments')
      setDepartments(response.data)
    } catch (error) {
      console.error('Error fetching departments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await axios.delete(`/api/departments/${id}`)
        fetchDepartments()
      } catch (error) {
        console.error('Error deleting department:', error)
      }
    }
  }

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)
      await axios.post('/api/departments', data)
      setOpenDialog(false)
      reset()
      fetchDepartments()
    } catch (error) {
      setSubmitError(error.response?.data?.message || 'Failed to save department.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading && departments.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Departments Management
        </Typography>
        <Box>
          <IconButton onClick={fetchDepartments} sx={{ mr: 1 }}>
            <Refresh />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Department
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(25, 118, 210, 0.05)' }}>
            <TableRow>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Description</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">No departments recorded.</TableCell>
              </TableRow>
            ) : (
              departments.map((department) => (
                <TableRow key={department.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Business sx={{ mr: 1.5, color: 'primary.main' }} />
                      <Typography variant="body2" fontWeight="medium">{department.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{department.description}</TableCell>
                  <TableCell>
                    <Chip
                      label="Active"
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton
                        size="small"
                        onClick={() => setSelectedDepartment(department)}
                        color="info"
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" color="primary">
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(department.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Department Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle fontWeight="bold">Add New Department</DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Department Name"
                  {...register('name')}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Description"
                  {...register('description')}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              </Grid>
            </Grid>
            {submitError && (
              <Alert severity="error" sx={{ mt: 2 }}>{submitError}</Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)} disabled={isSubmitting}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
            >
              {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Create Department'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={!!selectedDepartment} onClose={() => setSelectedDepartment(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Department Overview</DialogTitle>
        <DialogContent dividers>
          {selectedDepartment && (
            <Box>
              <Box mb={3} display="flex" alignItems="center" gap={2}>
                <Box sx={{ p: 2, bgcolor: 'primary.main', borderRadius: 2, color: 'white' }}>
                  <Business fontSize="large" />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight="bold">{selectedDepartment.name}</Typography>
                  <Typography variant="caption" color="textSecondary">ID: #{selectedDepartment.id}</Typography>
                </Box>
              </Box>

              <Typography variant="subtitle2" gutterBottom fontWeight="bold">Description</Typography>
              <Typography variant="body1" paragraph color="textPrimary">
                {selectedDepartment.description}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="caption" color="textSecondary" display="block">Creation Date</Typography>
              <Typography variant="body2">{selectedDepartment.createdAt ? new Date(selectedDepartment.createdAt).toLocaleDateString() : 'N/A'}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedDepartment(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Departments
