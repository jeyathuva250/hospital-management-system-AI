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
  TextField,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  CircularProgress,
  Alert,
  Tooltip,
  Avatar,
} from '@mui/material'
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  MedicalServices,
  Refresh,
} from '@mui/icons-material'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object().shape({
  fullName: yup.string().required('Full name is required'),
  specialization: yup.string().required('Specialization is required'),
  qualification: yup.string(),
  experience: yup.string(),
  phone: yup.string(),
  email: yup.string().email('Invalid email'),
  consultationFee: yup.number().typeError('Fee must be a number').positive('Fee must be positive'),
  availableFrom: yup.string(),
  availableTo: yup.string(),
  maxPatientsPerDay: yup.number().typeError('Must be a number').positive().integer(),
  departmentId: yup.number().required('Department is required'),
})

const Doctors = () => {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState(null)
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
    fetchDoctors()
    fetchDepartments()
  }, [])

  const fetchDoctors = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/doctors')
      setDoctors(response.data)
    } catch (error) {
      console.error('Error fetching doctors:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/api/departments')
      setDepartments(response.data)
    } catch (error) {
      console.error('Error fetching departments:', error)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchDoctors()
      return
    }
    try {
      setLoading(true)
      const response = await axios.get(`/api/doctors/search?searchTerm=${searchTerm}`)
      setDoctors(response.data.content || response.data)
    } catch (error) {
      console.error('Error searching doctors:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await axios.delete(`/api/doctors/${id}`)
        fetchDoctors()
      } catch (error) {
        console.error('Error deleting doctor:', error)
      }
    }
  }

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)
      await axios.post('/api/doctors', data)
      setOpenDialog(false)
      reset()
      fetchDoctors()
    } catch (error) {
      setSubmitError(error.response?.data?.message || 'Failed to save doctor.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading && doctors.length === 0) {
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
          Doctors Management
        </Typography>
        <Box>
          <IconButton onClick={fetchDoctors} sx={{ mr: 1 }}>
            <Refresh />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Doctor
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <TextField
          fullWidth
          placeholder="Search doctors by name or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          InputProps={{
            startAdornment: <Search color="action" sx={{ mr: 1 }} />,
            endAdornment: (
              <Button onClick={handleSearch} variant="text">Search</Button>
            )
          }}
        />
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableRow>
              <TableCell><strong>Doctor Name</strong></TableCell>
              <TableCell><strong>Specialization</strong></TableCell>
              <TableCell><strong>Experience</strong></TableCell>
              <TableCell><strong>Phone</strong></TableCell>
              <TableCell><strong>Department</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {doctors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">No doctors found.</TableCell>
              </TableRow>
            ) : (
              doctors.map((doctor) => (
                <TableRow key={doctor.id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                        {doctor.fullName.charAt(0)}
                      </Avatar>
                      {doctor.fullName}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={doctor.specialization}
                      size="small"
                      color="primary"
                      variant="outlined"
                      icon={<MedicalServices sx={{ fontSize: '1rem !important' }} />}
                    />
                  </TableCell>
                  <TableCell>{doctor.experience} Yrs</TableCell>
                  <TableCell>{doctor.phone}</TableCell>
                  <TableCell>
                    <Chip label={doctor.departmentName} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton
                        size="small"
                        onClick={() => setSelectedDoctor(doctor)}
                        color="info"
                      >
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" color="primary">
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(doctor.id)}
                        color="error"
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Doctor Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle fontWeight="bold">Register New Doctor</DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  {...register('fullName')}
                  error={!!errors.fullName}
                  helperText={errors.fullName?.message}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  select
                  label="Department"
                  {...register('departmentId')}
                  error={!!errors.departmentId}
                  helperText={errors.departmentId?.message}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Specialization"
                  {...register('specialization')}
                  error={!!errors.specialization}
                  helperText={errors.specialization?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Qualification"
                  {...register('qualification')}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Experience (Years)"
                  {...register('experience')}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Consultation Fee"
                  type="number"
                  {...register('consultationFee')}
                  error={!!errors.consultationFee}
                  helperText={errors.consultationFee?.message}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  {...register('phone')}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Email"
                  {...register('email')}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Available From"
                  type="time"
                  InputLabelProps={{ shrink: true }}
                  {...register('availableFrom')}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Available To"
                  type="time"
                  InputLabelProps={{ shrink: true }}
                  {...register('availableTo')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Max Patients Per Day"
                  type="number"
                  {...register('maxPatientsPerDay')}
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
              startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {isSubmitting ? 'Saving...' : 'Register Doctor'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* View Doctor Details Dialog */}
      <Dialog open={!!selectedDoctor} onClose={() => setSelectedDoctor(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Doctor Profile</DialogTitle>
        <DialogContent dividers>
          {selectedDoctor && (
            <Grid container spacing={3}>
              <Grid item xs={12} display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                  {selectedDoctor.fullName.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight="bold">{selectedDoctor.fullName}</Typography>
                  <Typography variant="body2" color="primary">{selectedDoctor.specialization}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Department</Typography>
                <Typography variant="body1" fontWeight="medium">{selectedDoctor.departmentName}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Experience</Typography>
                <Typography variant="body1">{selectedDoctor.experience} Years</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="textSecondary">Qualification</Typography>
                <Typography variant="body1">{selectedDoctor.qualification}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Phone</Typography>
                <Typography variant="body1">{selectedDoctor.phone}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Email</Typography>
                <Typography variant="body1">{selectedDoctor.email}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Consultation Fee</Typography>
                <Typography variant="body1" color="success.main" fontWeight="bold">LKR {selectedDoctor.consultationFee}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Availability</Typography>
                <Typography variant="body1">{selectedDoctor.availableFrom} - {selectedDoctor.availableTo}</Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedDoctor(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Doctors
