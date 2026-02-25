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
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  Fade,
  Divider,
  Tooltip,
  useTheme,
  alpha,
  Autocomplete,
  CircularProgress,
  Alert,
} from '@mui/material'
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Event,
  CheckCircle,
  Cancel,
  Schedule,
  Person,
  CalendarToday,
  AccessTime,
  MedicalServices,
  Search,
  Refresh,
} from '@mui/icons-material'
import axios from 'axios'
import { format, parseISO } from 'date-fns'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object().shape({
  patientId: yup.number().required('Patient is required'),
  doctorId: yup.number().required('Doctor is required'),
  appointmentDate: yup.string().required('Date is required'),
  timeSlot: yup.string().required('Time slot is required'),
  symptoms: yup.string().required('Symptoms are required'),
  notes: yup.string(),
})

const TIME_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
]

const Appointments = () => {
  const theme = useTheme()
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      timeSlot: '09:00 AM',
      appointmentDate: format(new Date(), 'yyyy-MM-dd')
    }
  })

  useEffect(() => {
    fetchAppointments()
    fetchPatients()
    fetchDoctors()
  }, [])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/appointments')
      setAppointments(response.data)
    } catch (error) {
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/patients')
      setPatients(response.data)
    } catch (error) {
      console.error('Error fetching patients:', error)
    }
  }

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors')
      setDoctors(response.data)
    } catch (error) {
      console.error('Error fetching doctors:', error)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await axios.delete(`/api/appointments/${id}`)
        fetchAppointments()
      } catch (error) {
        console.error('Error deleting appointment:', error)
      }
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`/api/appointments/${id}/status?status=${status}`)
      fetchAppointments()
    } catch (error) {
      console.error('Error updating appointment status:', error)
    }
  }

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      // LocalDateTime conversion for backend
      const appointmentDateTime = `${data.appointmentDate}T00:00:00`

      const payload = {
        ...data,
        appointmentDate: appointmentDateTime
      }

      await axios.post('/api/appointments', payload)
      setOpenDialog(false)
      reset()
      fetchAppointments()
    } catch (error) {
      setSubmitError(error.response?.data?.message || 'Failed to book appointment. Please check availability.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'BOOKED': return 'primary'
      case 'COMPLETED': return 'success'
      case 'CANCELLED': return 'error'
      case 'NO_SHOW': return 'warning'
      default: return 'default'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'BOOKED': return <Schedule />
      case 'COMPLETED': return <CheckCircle />
      case 'CANCELLED': return <Cancel />
      default: return <Event />
    }
  }

  if (loading && appointments.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Fade in timeout={800}>
        <Box mb={4}>
          <Card
            sx={{
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.9)} 0%, ${alpha(theme.palette.primary.dark, 0.8)} 100%)`,
              color: 'white',
              p: 4,
              borderRadius: 3,
              boxShadow: theme.shadows[8]
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                <Box>
                  <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
                    Appointments
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Schedule and manage patient clinical visits
                  </Typography>
                </Box>
                <Box display="flex" gap={2}>
                  <IconButton onClick={fetchAppointments} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                    <Refresh />
                  </IconButton>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Add />}
                    onClick={() => setOpenDialog(true)}
                    sx={{
                      bgcolor: 'white',
                      color: theme.palette.primary.main,
                      '&:hover': { bgcolor: alpha(theme.palette.common.white, 0.9) }
                    }}
                  >
                    New Booking
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Fade>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="overline" color="textSecondary" fontWeight="bold">Active Bookings</Typography>
            <Typography variant="h4" fontWeight="bold">{appointments.filter(a => a.status === 'BOOKED').length}</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 1, borderRadius: 2, display: 'flex', alignItems: 'center' }}>
            <Search sx={{ ml: 2, mr: 1, color: 'text.secondary' }} />
            <TextField
              fullWidth
              variant="standard"
              placeholder="Search by patient, doctor or symptoms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ disableUnderline: true, sx: { py: 1 } }}
            />
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: theme.shadows[4] }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
              <TableRow>
                <TableCell><strong>Patient</strong></TableCell>
                <TableCell><strong>Doctor</strong></TableCell>
                <TableCell><strong>Scheduled Time</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments
                .filter(a =>
                  a.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  a.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  a.symptoms?.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>{a.patientName?.charAt(0)}</Avatar>
                        <Typography variant="body2" fontWeight="medium">{a.patientName}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">Dr. {a.doctorName}</Typography>
                      <Typography variant="caption" color="textSecondary">{a.doctorSpecialization}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <CalendarToday fontSize="small" color="action" />
                        <Typography variant="body2">{format(parseISO(a.appointmentDate), 'MMM dd, yyyy')}</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <AccessTime fontSize="small" color="action" />
                        <Typography variant="body2">{a.timeSlot}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={a.status}
                        color={getStatusColor(a.status)}
                        size="small"
                        sx={{ fontWeight: 'bold' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Details">
                        <IconButton size="small" onClick={() => setSelectedAppointment(a)} color="info"><Visibility fontSize="small" /></IconButton>
                      </Tooltip>
                      {a.status === 'BOOKED' && (
                        <>
                          <Tooltip title="Complete">
                            <IconButton size="small" color="success" onClick={() => handleStatusUpdate(a.id, 'COMPLETED')}><CheckCircle fontSize="small" /></IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <IconButton size="small" color="error" onClick={() => handleStatusUpdate(a.id, 'CANCELLED')}><Cancel fontSize="small" /></IconButton>
                          </Tooltip>
                        </>
                      )}
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(a.id)}><Delete fontSize="small" /></IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Booking Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle fontWeight="bold">Create New Appointment</DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Controller
                  name="patientId"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={patients}
                      getOptionLabel={(option) => option.fullName || ''}
                      onChange={(_, data) => field.onChange(data?.id)}
                      renderInput={(params) => (
                        <TextField {...params} label="Select Patient" error={!!errors.patientId} helperText={errors.patientId?.message} />
                      )}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="doctorId"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={doctors}
                      getOptionLabel={(option) => `Dr. ${option.fullName} (${option.specialization})` || ''}
                      onChange={(_, data) => field.onChange(data?.id)}
                      renderInput={(params) => (
                        <TextField {...params} label="Select Doctor" error={!!errors.doctorId} helperText={errors.doctorId?.message} />
                      )}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={6}>
                <Controller
                  name="appointmentDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="date"
                      label="Appointment Date"
                      InputLabelProps={{ shrink: true }}
                      error={!!errors.appointmentDate}
                      helperText={errors.appointmentDate?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={!!errors.timeSlot}>
                  <InputLabel>Time Slot</InputLabel>
                  <Controller
                    name="timeSlot"
                    control={control}
                    render={({ field }) => (
                      <Select {...field} label="Time Slot">
                        {TIME_SLOTS.map(slot => <MenuItem key={slot} value={slot}>{slot}</MenuItem>)}
                      </Select>
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Symptoms"
                  multiline
                  rows={2}
                  {...control.register('symptoms')}
                  error={!!errors.symptoms}
                  helperText={errors.symptoms?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Additional Notes"
                  multiline
                  rows={2}
                  {...control.register('notes')}
                />
              </Grid>
            </Grid>
            {submitError && <Alert severity="error" sx={{ mt: 2 }}>{submitError}</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Confirm Booking'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={!!selectedAppointment} onClose={() => setSelectedAppointment(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Appointment Details</DialogTitle>
        <DialogContent dividers>
          {selectedAppointment && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Chip label={selectedAppointment.status} color={getStatusColor(selectedAppointment.status)} sx={{ fontWeight: 'bold' }} />
                  <Typography variant="caption">#{selectedAppointment.id}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Patient</Typography>
                <Typography variant="body1" fontWeight="bold">{selectedAppointment.patientName}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Doctor</Typography>
                <Typography variant="body1" fontWeight="bold">Dr. {selectedAppointment.doctorName}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Date</Typography>
                <Typography variant="body1">{format(parseISO(selectedAppointment.appointmentDate), 'PPPP')}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Time Slot</Typography>
                <Typography variant="body1">{selectedAppointment.timeSlot}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: alpha(theme.palette.info.main, 0.05) }}>
                  <Typography variant="subtitle2" fontWeight="bold">Symptoms</Typography>
                  <Typography variant="body2">{selectedAppointment.symptoms}</Typography>
                </Paper>
              </Grid>
              {selectedAppointment.notes && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="textSecondary">Notes</Typography>
                  <Typography variant="body2">{selectedAppointment.notes}</Typography>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedAppointment(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Appointments
