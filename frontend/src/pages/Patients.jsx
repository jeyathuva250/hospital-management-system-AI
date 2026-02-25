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
} from '@mui/material'
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Refresh,
} from '@mui/icons-material'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object().shape({
  fullName: yup.string().required('Full name is required').max(100, 'Name too long'),
  age: yup.number().typeError('Age must be a number').positive().integer().required('Age is required'),
  gender: yup.string().oneOf(['MALE', 'FEMALE', 'OTHER'], 'Invalid gender').required('Gender is required'),
  phone: yup.string().required('Phone number is required'),
  address: yup.string().max(200, 'Address too long'),
  bloodGroup: yup.string(),
  emergencyContact: yup.string(),
  medicalHistory: yup.string(),
})

const Patients = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      gender: 'MALE',
    }
  })

  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/patients')
      setPatients(response.data)
    } catch (error) {
      console.error('Error fetching patients:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchPatients()
      return
    }
    try {
      setLoading(true)
      const response = await axios.get(`/api/patients/search?searchTerm=${searchTerm}`)
      setPatients(response.data.content || response.data)
    } catch (error) {
      console.error('Error searching patients:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await axios.delete(`/api/patients/${id}`)
        fetchPatients()
      } catch (error) {
        console.error('Error deleting patient:', error)
      }
    }
  }

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)
      await axios.post('/api/patients', data)
      setOpenDialog(false)
      reset()
      fetchPatients()
    } catch (error) {
      setSubmitError(error.response?.data?.message || 'Failed to save patient. Check if user ID is required.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading && patients.length === 0) {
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
          Patients Management
        </Typography>
        <Box>
          <IconButton onClick={fetchPatients} sx={{ mr: 1 }}>
            <Refresh />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Add Patient
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search patients by name or phone..."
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
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Age</strong></TableCell>
              <TableCell><strong>Gender</strong></TableCell>
              <TableCell><strong>Phone</strong></TableCell>
              <TableCell><strong>Blood Group</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">No patients found.</TableCell>
              </TableRow>
            ) : (
              patients.map((patient) => (
                <TableRow key={patient.id} hover>
                  <TableCell>{patient.fullName}</TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>
                    <Chip
                      label={patient.gender}
                      size="small"
                      variant="outlined"
                      color={patient.gender === 'MALE' ? 'primary' : patient.gender === 'FEMALE' ? 'secondary' : 'default'}
                    />
                  </TableCell>
                  <TableCell>{patient.phone}</TableCell>
                  <TableCell>
                    <Chip label={patient.bloodGroup || 'N/A'} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton
                        size="small"
                        onClick={() => setSelectedPatient(patient)}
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
                        onClick={() => handleDelete(patient.id)}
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

      {/* Add Patient Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle fontWeight="bold">Register New Patient</DialogTitle>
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
                  label="Age"
                  type="number"
                  {...register('age')}
                  error={!!errors.age}
                  helperText={errors.age?.message}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  select
                  label="Gender"
                  defaultValue="MALE"
                  {...register('gender')}
                  error={!!errors.gender}
                  helperText={errors.gender?.message}
                >
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  {...register('phone')}
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  {...register('address')}
                  error={!!errors.address}
                  helperText={errors.address?.message}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Blood Group"
                  {...register('bloodGroup')}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Emergency Contact"
                  {...register('emergencyContact')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Medical History"
                  {...register('medicalHistory')}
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
              {isSubmitting ? 'Saving...' : 'Register Patient'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* View Patient Details Dialog */}
      <Dialog open={!!selectedPatient} onClose={() => setSelectedPatient(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Patient Detailed Profile</DialogTitle>
        <DialogContent dividers>
          {selectedPatient && (
            <Grid container spacing={3}>
              <Grid item xs={12} display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                  {selectedPatient.fullName.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight="bold">{selectedPatient.fullName}</Typography>
                  <Typography variant="body2" color="textSecondary">ID: #{selectedPatient.id}</Typography>
                </Box>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary" display="block">Age</Typography>
                <Typography variant="body1">{selectedPatient.age} Years</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary" display="block">Gender</Typography>
                <Typography variant="body1">{selectedPatient.gender}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary" display="block">Phone</Typography>
                <Typography variant="body1">{selectedPatient.phone}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary" display="block">Blood Group</Typography>
                <Typography variant="body1">{selectedPatient.bloodGroup || 'Not Specified'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="textSecondary" display="block">Address</Typography>
                <Typography variant="body1">{selectedPatient.address || 'No address provided'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="textSecondary" display="block">Emergency Contact</Typography>
                <Typography variant="body1">{selectedPatient.emergencyContact || 'Not provided'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.01)' }}>
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">Medical History</Typography>
                  <Typography variant="body2">{selectedPatient.medicalHistory || 'No previous medical history recorded.'}</Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedPatient(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Patients
