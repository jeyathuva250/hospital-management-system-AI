import React, { useState, useEffect } from 'react'
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Button,
  LinearProgress,
  Fade,
  useTheme,
  alpha,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  IconButton,
  Tooltip,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material'
import {
  Person,
  MedicalServices,
  Event,
  CalendarToday,
  AccessTime,
  Search,
  FilterList,
  Refresh,
  CheckCircle,
  Cancel,
  Schedule,
  Payment,
  LocalHospital,
  Edit,
  Delete,
} from '@mui/icons-material'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'
import { format, parseISO, addMinutes, isAfter, isBefore } from 'date-fns'

const PatientDashboard = () => {
  const theme = useTheme()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [availableSlots, setAvailableSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [visitType, setVisitType] = useState('')
  const [bookingDialog, setBookingDialog] = useState(false)
  const [paymentDialog, setPaymentDialog] = useState(false)
  const [rescheduleDialog, setRescheduleDialog] = useState(false)
  const [cancelDialog, setCancelDialog] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [specializationFilter, setSpecializationFilter] = useState('')
  const [temporarilyLockedSlots, setTemporarilyLockedSlots] = useState(new Set())

  useEffect(() => {
    fetchPatientData()
  }, [])

  const fetchPatientData = async () => {
    try {
      const [doctorsRes, appointmentsRes] = await Promise.all([
        axios.get('/api/doctors'),
        axios.get(`/api/appointments/patient/${user?.id}`)
      ])
      setDoctors(doctorsRes.data)
      setAppointments(appointmentsRes.data)
    } catch (error) {
      console.error('Error fetching patient data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTimeSlots = (doctor) => {
    const slots = []
    const startTime = new Date()
    startTime.setHours(9, 0, 0) // 9:00 AM start
    const endTime = new Date()
    endTime.setHours(13, 0, 0) // 1:00 PM end (4 hours total)
    
    // Generate 15-minute slots for first 3 hours (online booking)
    const onlineEndTime = new Date()
    onlineEndTime.setHours(12, 0, 0) // 12:00 PM (3 hours for online)
    
    let currentTime = startTime
    while (currentTime < onlineEndTime) {
      const slotEnd = addMinutes(currentTime, 15)
      const slotId = `${format(currentTime, 'HH:mm')}-${format(slotEnd, 'HH:mm')}`
      
      // Check if slot is already booked
      const isBooked = appointments.some(apt => 
        apt.doctorId === doctor.id && 
        apt.timeSlot === slotId &&
        apt.status === 'BOOKED'
      )
      
      // Check if slot is temporarily locked
      const isLocked = temporarilyLockedSlots.has(`${doctor.id}-${slotId}`)
      
      slots.push({
        id: slotId,
        startTime: currentTime,
        endTime: slotEnd,
        time: format(currentTime, 'HH:mm'),
        available: !isBooked && !isLocked,
        type: 'online'
      })
      
      currentTime = slotEnd
    }
    
    // Generate physical slots (last hour)
    while (currentTime < endTime) {
      const slotEnd = addMinutes(currentTime, 15)
      const slotId = `${format(currentTime, 'HH:mm')}-${format(slotEnd, 'HH:mm')}`
      
      const isBooked = appointments.some(apt => 
        apt.doctorId === doctor.id && 
        apt.timeSlot === slotId &&
        apt.status === 'BOOKED'
      )
      
      slots.push({
        id: slotId,
        startTime: currentTime,
        endTime: slotEnd,
        time: format(currentTime, 'HH:mm'),
        available: !isBooked,
        type: 'physical'
      })
      
      currentTime = slotEnd
    }
    
    return slots
  }

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor)
    const slots = generateTimeSlots(doctor)
    setAvailableSlots(slots)
    setBookingDialog(true)
  }

  const handleSlotSelect = (slot) => {
    if (!slot.available) return
    
    setSelectedSlot(slot)
    // Temporarily lock the slot for 15 minutes
    const lockKey = `${selectedDoctor.id}-${slot.id}`
    setTemporarilyLockedSlots(prev => new Set(prev).add(lockKey))
    
    // Auto-release lock after 15 minutes
    setTimeout(() => {
      setTemporarilyLockedSlots(prev => {
        const newSet = new Set(prev)
        newSet.delete(lockKey)
        return newSet
      })
    }, 15 * 60 * 1000)
    
    setBookingDialog(false)
    setPaymentDialog(true)
  }

  const handleVisitTypeSelect = (type) => {
    setVisitType(type)
    setPaymentDialog(false)
    // Proceed to payment (would integrate with payment gateway)
    handleBookingConfirmation()
  }

  const handleBookingConfirmation = async () => {
    try {
      const bookingData = {
        doctorId: selectedDoctor.id,
        patientId: user?.id,
        appointmentDate: selectedSlot.startTime.toISOString().split('T')[0],
        timeSlot: selectedSlot.id,
        visitType: visitType,
        status: 'BOOKED',
        consultationFee: selectedDoctor.consultationFee,
        paymentStatus: 'PAID'
      }
      
      await axios.post('/api/appointments', bookingData)
      
      // Release the temporary lock
      const lockKey = `${selectedDoctor.id}-${selectedSlot.id}`
      setTemporarilyLockedSlots(prev => {
        const newSet = new Set(prev)
        newSet.delete(lockKey)
        return newSet
      })
      
      fetchPatientData()
      setPaymentDialog(false)
      setBookingDialog(false)
      setSelectedDoctor(null)
      setSelectedSlot(null)
      setVisitType('')
    } catch (error) {
      console.error('Error booking appointment:', error)
    }
  }

  const handleReschedule = (appointment) => {
    setSelectedAppointment(appointment)
    setRescheduleDialog(true)
  }

  const handleCancel = (appointment) => {
    setSelectedAppointment(appointment)
    setCancelDialog(true)
  }

  const handleCancelConfirmation = async () => {
    try {
      const penalty = selectedAppointment.visitType === 'Disease Consultation' ? 0.3 : 0.15
      const refundAmount = selectedAppointment.consultationFee * (1 - penalty)
      
      await axios.patch(`/api/appointments/${selectedAppointment.id}/cancel`, {
        penalty,
        refundAmount
      })
      
      fetchPatientData()
      setCancelDialog(false)
      setSelectedAppointment(null)
    } catch (error) {
      console.error('Error cancelling appointment:', error)
    }
  }

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialization = !specializationFilter || doctor.specialization === specializationFilter
    return matchesSearch && matchesSpecialization
  })

  const specializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))]

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading your dashboard...
            </Typography>
          </Paper>
        </Fade>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Welcome Header */}
      <Fade in timeout={800}>
        <Card 
          sx={{ 
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.9)} 0%, ${alpha(theme.palette.primary.dark, 0.8)} 100%)`,
            color: 'white',
            p: 4,
            borderRadius: 3,
            boxShadow: theme.shadows[8],
            mb: 4
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box display="flex" alignItems="center" gap={3}>
              <Avatar 
                sx={{ 
                  bgcolor: 'white', 
                  color: theme.palette.primary.main,
                  width: 64, 
                  height: 64 
                }}
              >
                <Person sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
                  Welcome back, {user?.username}!
                </Typography>
                <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                  Patient Dashboard - Book and manage your appointments
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Fade>

      {/* Quick Stats */}
      <Fade in timeout={1000}>
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                    <Event />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {appointments.filter(a => a.status === 'BOOKED').length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Upcoming</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                    <CheckCircle />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {appointments.filter(a => a.status === 'COMPLETED').length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Completed</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                    <MedicalServices />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {doctors.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Available Doctors</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                    <Schedule />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {appointments.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Total Appointments</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Doctor Selection */}
      <Fade in timeout={1200}>
        <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[4], mb: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h5" fontWeight="bold" mb={3}>
              Find and Book Doctors
            </Typography>
            
            <Grid container spacing={2} mb={3}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  placeholder="Search by doctor name or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Specialization</InputLabel>
                  <Select
                    value={specializationFilter}
                    onChange={(e) => setSpecializationFilter(e.target.value)}
                    label="Specialization"
                  >
                    <MenuItem value="">All Specializations</MenuItem>
                    {specializations.map(spec => (
                      <MenuItem key={spec} value={spec}>{spec}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              {filteredDoctors.map(doctor => (
                <Grid item xs={12} md={6} lg={4} key={doctor.id}>
                  <Card 
                    sx={{ 
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[8] }
                    }}
                    onClick={() => handleDoctorSelect(doctor)}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {doctor.fullName?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            Dr. {doctor.fullName}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {doctor.specialization}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" color="textSecondary">
                          ID: {doctor.id}
                        </Typography>
                        <Typography variant="body1" color="success.main" fontWeight="bold">
                          LKR {doctor.consultationFee}
                        </Typography>
                      </Box>
                      <Box mt={2}>
                        <Typography variant="body2" color="textSecondary">
                          Available: {doctor.availableFrom} - {doctor.availableTo}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Fade>

      {/* My Appointments */}
      <Fade in timeout={1400}>
        <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[4] }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h5" fontWeight="bold" mb={3}>
              My Appointments
            </Typography>
            
            {appointments.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Typography variant="body1" color="textSecondary">
                  No appointments scheduled yet
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {appointments.map(appointment => (
                  <Grid item xs={12} md={6} lg={4} key={appointment.id}>
                    <Card variant="outlined">
                      <CardContent sx={{ p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                          <Chip
                            label={appointment.status}
                            color={appointment.status === 'BOOKED' ? 'primary' : 
                                   appointment.status === 'COMPLETED' ? 'success' : 'error'}
                            size="small"
                          />
                          <Typography variant="body2" color="textSecondary">
                            #{appointment.id}
                          </Typography>
                        </Box>
                        
                        <Typography variant="h6" fontWeight="bold" mb={1}>
                          Dr. {appointment.doctorName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" mb={1}>
                          {appointment.doctorSpecialization}
                        </Typography>
                        
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <CalendarToday fontSize="small" />
                          <Typography variant="body2">
                            {format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                          <AccessTime fontSize="small" />
                          <Typography variant="body2">
                            {appointment.timeSlot}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" color="textSecondary" mb={2}>
                          Visit Type: {appointment.visitType}
                        </Typography>
                        
                        {appointment.status === 'BOOKED' && (
                          <Box display="flex" gap={1}>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleReschedule(appointment)}
                              startIcon={<Schedule />}
                            >
                              Reschedule
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleCancel(appointment)}
                              startIcon={<Cancel />}
                            >
                              Cancel
                            </Button>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </CardContent>
        </Card>
      </Fade>

      {/* Doctor Selection Dialog */}
      <Dialog open={bookingDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Select Time Slot - Dr. {selectedDoctor?.fullName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" mb={2}>
            Online slots available (9:00 AM - 12:00 PM) - Physical slots (12:00 PM - 1:00 PM)
          </Typography>
          
          <Grid container spacing={2}>
            {availableSlots.map(slot => (
              <Grid item xs={12} sm={6} md={4} key={slot.id}>
                <Card
                  sx={{
                    cursor: slot.available ? 'pointer' : 'not-allowed',
                    opacity: slot.available ? 1 : 0.5,
                    border: slot.available ? `2px solid ${theme.palette.primary.main}` : '1px solid #e0e0e0',
                    '&:hover': slot.available ? { boxShadow: theme.shadows[4] } : {}
                  }}
                  onClick={() => handleSlotSelect(slot)}
                >
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">
                      {slot.time}
                    </Typography>
                    <Chip
                      label={slot.type}
                      size="small"
                      color={slot.type === 'online' ? 'primary' : 'secondary'}
                      sx={{ mt: 1 }}
                    />
                    {!slot.available && (
                      <Typography variant="caption" color="error" display="block" mt={1}>
                        {temporarilyLockedSlots.has(`${selectedDoctor?.id}-${slot.id}`) ? 'Locked' : 'Booked'}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBookingDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Visit Type Selection Dialog */}
      <Dialog open={paymentDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Select Visit Type
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" mb={3}>
            Please select the type of consultation you need
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Card
                sx={{
                  cursor: 'pointer',
                  border: visitType === 'Disease Consultation' ? `2px solid ${theme.palette.primary.main}` : '1px solid #e0e0e0',
                  '&:hover': { boxShadow: theme.shadows[4] }
                }}
                onClick={() => handleVisitTypeSelect('Disease Consultation')}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <MedicalServices sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                  <Typography variant="h6" fontWeight="bold">
                    Disease Consultation
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Full medical examination and diagnosis
                  </Typography>
                  <Typography variant="body1" color="success.main" fontWeight="bold" mt={1}>
                    LKR {selectedDoctor?.consultationFee}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Card
                sx={{
                  cursor: 'pointer',
                  border: visitType === 'Report Review' ? `2px solid ${theme.palette.primary.main}` : '1px solid #e0e0e0',
                  '&:hover': { boxShadow: theme.shadows[4] }
                }}
                onClick={() => handleVisitTypeSelect('Report Review')}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Event sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                  <Typography variant="h6" fontWeight="bold">
                    Report Review
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Review of medical reports and tests
                  </Typography>
                  <Typography variant="body1" color="success.main" fontWeight="bold" mt={1}>
                    LKR {selectedDoctor?.consultationFee}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialog(false)}>Back</Button>
        </DialogActions>
      </Dialog>

      {/* Cancellation Confirmation Dialog */}
      <Dialog open={cancelDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold" color="error">
            Cancel Appointment
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body2">
              {selectedAppointment?.visitType === 'Disease Consultation' 
                ? '30% will be deducted as penalty (70% refund)'
                : '15% will be deducted as penalty (85% refund)'}
            </Typography>
          </Alert>
          <Typography variant="body2">
            Are you sure you want to cancel this appointment?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)}>No, Keep Appointment</Button>
          <Button 
            onClick={handleCancelConfirmation} 
            variant="contained" 
            color="error"
            startIcon={<Cancel />}
          >
            Yes, Cancel & Process Refund
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default PatientDashboard
