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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
} from '@mui/material'
import {
  AdminPanelSettings,
  People,
  MedicalServices,
  Business,
  Event,
  Phone,
  Schedule,
  Add,
  Edit,
  Delete,
  Visibility,
  LocalHospital,
  Assessment,
  TrendingUp,
  PhoneInTalk,
  Person,
  CalendarToday,
  AccessTime,
  CheckCircle,
  Cancel,
} from '@mui/icons-material'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'
import { format, parseISO, addMinutes } from 'date-fns'

const AdminDashboard = () => {
  const theme = useTheme()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [stats, setStats] = useState({})
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [departments, setDepartments] = useState([])
  const [manualBookingDialog, setManualBookingDialog] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [availableSlots, setAvailableSlots] = useState([])
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    appointmentDate: '',
    timeSlot: '',
    visitType: '',
    notes: ''
  })

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    try {
      const [statsRes, appointmentsRes, doctorsRes, patientsRes, departmentsRes] = await Promise.all([
        axios.get('/api/dashboard/statistics'),
        axios.get('/api/appointments'),
        axios.get('/api/doctors'),
        axios.get('/api/patients'),
        axios.get('/api/departments')
      ])
      
      setStats(statsRes.data)
      setAppointments(appointmentsRes.data)
      setDoctors(doctorsRes.data)
      setPatients(patientsRes.data)
      setDepartments(departmentsRes.data)
    } catch (error) {
      console.error('Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTimeSlots = (doctor) => {
    const slots = []
    const startTime = new Date()
    startTime.setHours(9, 0, 0) // 9:00 AM start
    const endTime = new Date()
    endTime.setHours(13, 0, 0) // 1:00 PM end
    
    let currentTime = startTime
    while (currentTime < endTime) {
      const slotEnd = addMinutes(currentTime, 15)
      const slotId = `${format(currentTime, 'HH:mm')}-${format(slotEnd, 'HH:mm')}`
      
      // Check if slot is already booked
      const isBooked = appointments.some(apt => 
        apt.doctorId === doctor.id && 
        apt.timeSlot === slotId &&
        apt.status === 'BOOKED'
      )
      
      // Determine slot type
      const slotTime = format(currentTime, 'HH:mm')
      const isOnlineSlot = currentTime.getHours() < 12 // Before 12 PM = online
      
      slots.push({
        id: slotId,
        startTime: currentTime,
        endTime: slotEnd,
        time: slotTime,
        available: !isBooked,
        type: isOnlineSlot ? 'online' : 'physical'
      })
      
      currentTime = slotEnd
    }
    
    return slots
  }

  const handleManualBooking = (doctor) => {
    setSelectedDoctor(doctor)
    const slots = generateTimeSlots(doctor)
    setAvailableSlots(slots)
    setManualBookingDialog(true)
  }

  const handleManualBookingSubmit = async () => {
    try {
      // First create or find patient
      let patientId = null
      const existingPatient = patients.find(p => p.email === bookingForm.patientEmail)
      
      if (!existingPatient) {
        const newPatient = await axios.post('/api/patients', {
          fullName: bookingForm.patientName,
          email: bookingForm.patientEmail,
          phone: bookingForm.patientPhone,
          dateOfBirth: new Date().toISOString().split('T')[0],
          gender: 'OTHER',
          address: 'To be updated',
          emergencyContact: bookingForm.patientPhone
        })
        patientId = newPatient.data.id
      } else {
        patientId = existingPatient.id
      }
      
      // Create appointment
      await axios.post('/api/appointments', {
        doctorId: selectedDoctor.id,
        patientId: patientId,
        appointmentDate: bookingForm.appointmentDate,
        timeSlot: bookingForm.timeSlot,
        visitType: bookingForm.visitType,
        status: 'BOOKED',
        consultationFee: selectedDoctor.consultationFee,
        paymentStatus: 'PAID',
        notes: bookingForm.notes,
        bookingType: 'MANUAL'
      })
      
      fetchAdminData()
      setManualBookingDialog(false)
      setSelectedDoctor(null)
      setBookingForm({
        patientName: '',
        patientPhone: '',
        patientEmail: '',
        appointmentDate: '',
        timeSlot: '',
        visitType: '',
        notes: ''
      })
    } catch (error) {
      console.error('Error creating manual booking:', error)
    }
  }

  const getSlotStatistics = () => {
    const onlineSlots = appointments.filter(a => {
      const hour = parseInt(a.timeSlot?.split(':')[0])
      return hour >= 9 && hour < 12 && a.status === 'BOOKED'
    })
    
    const physicalSlots = appointments.filter(a => {
      const hour = parseInt(a.timeSlot?.split(':')[0])
      return hour >= 12 && hour < 13 && a.status === 'BOOKED'
    })
    
    return {
      onlineBooked: onlineSlots.length,
      onlineAvailable: 36 - onlineSlots.length, // 3 hours * 4 slots per hour * 3 doctors (example)
      physicalBooked: physicalSlots.length,
      physicalAvailable: 12 - physicalSlots.length // 1 hour * 4 slots per hour * 3 doctors
    }
  }

  const slotStats = getSlotStatistics()

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading admin dashboard...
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
                <AdminPanelSettings sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
                  Welcome back, {user?.username}!
                </Typography>
                <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                  Administrator Dashboard - Manage hospital operations
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Fade>

      {/* Overview Statistics */}
      <Fade in timeout={1000}>
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2] }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                    <People />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalPatients || 0}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Total Patients</Typography>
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
                    <MedicalServices />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalDoctors || 0}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Total Doctors</Typography>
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
                    <Event />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalAppointments || 0}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Total Appointments</Typography>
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
                    <Business />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalDepartments || 0}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Departments</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Tabs Navigation */}
      <Fade in timeout={1200}>
        <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[4] }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            sx={{ borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}
          >
            <Tab label="Slot Management" />
            <Tab label="All Appointments" />
            <Tab label="Manual Booking" />
            <Tab label="System Overview" />
          </Tabs>

          {/* Tab 0: Slot Management */}
          {activeTab === 0 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Slot Management Overview
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight="bold" mb={2} color="primary.main">
                        Online Slots (9:00 AM - 12:00 PM)
                      </Typography>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="body2">Booked:</Typography>
                        <Chip label={slotStats.onlineBooked} color="primary" size="small" />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2">Available:</Typography>
                        <Chip label={slotStats.onlineAvailable} color="success" size="small" />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight="bold" mb={2} color="secondary.main">
                        Physical Slots (12:00 PM - 1:00 PM)
                      </Typography>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="body2">Booked:</Typography>
                        <Chip label={slotStats.physicalBooked} color="secondary" size="small" />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2">Available:</Typography>
                        <Chip label={slotStats.physicalAvailable} color="success" size="small" />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          )}

          {/* Tab 1: All Appointments */}
          {activeTab === 1 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                All Appointments
              </Typography>
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Patient</TableCell>
                      <TableCell>Doctor</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Booking Type</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.map(appointment => (
                      <TableRow key={appointment.id} hover>
                        <TableCell>#{appointment.id}</TableCell>
                        <TableCell>{appointment.patientName}</TableCell>
                        <TableCell>Dr. {appointment.doctorName}</TableCell>
                        <TableCell>{format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>{appointment.timeSlot}</TableCell>
                        <TableCell>{appointment.visitType}</TableCell>
                        <TableCell>
                          <Chip
                            label={appointment.status}
                            color={appointment.status === 'BOOKED' ? 'primary' : 
                                   appointment.status === 'COMPLETED' ? 'success' : 'error'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={appointment.bookingType || 'ONLINE'}
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Tab 2: Manual Booking */}
          {activeTab === 2 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Manual Booking - Call-in Patients
              </Typography>
              
              <Typography variant="body2" color="textSecondary" mb={3}>
                Select a doctor to manually book patients who call for appointments
              </Typography>
              
              <Grid container spacing={3}>
                {doctors.map(doctor => (
                  <Grid item xs={12} md={6} lg={4} key={doctor.id}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[8] }
                      }}
                      onClick={() => handleManualBooking(doctor)}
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
                            Fee: LKR {doctor.consultationFee}
                          </Typography>
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<PhoneInTalk />}
                          >
                            Book Call-in
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          )}

          {/* Tab 3: System Overview */}
          {activeTab === 3 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                System Overview
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight="bold" mb={2}>
                        Recent Activity
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        • {appointments.filter(a => a.status === 'BOOKED').length} appointments booked today
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        • {appointments.filter(a => a.status === 'COMPLETED').length} appointments completed today
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        • {doctors.length} doctors currently available
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight="bold" mb={2}>
                        Department Status
                      </Typography>
                      {departments.map(dept => (
                        <Box key={dept.id} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2">{dept.name}</Typography>
                          <Chip label="Active" color="success" size="small" />
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          )}
        </Card>
      </Fade>

      {/* Manual Booking Dialog */}
      <Dialog open={manualBookingDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Manual Booking - Dr. {selectedDoctor?.fullName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" mb={3}>
            Fill in patient details for call-in booking
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Patient Name"
                value={bookingForm.patientName}
                onChange={(e) => setBookingForm({...bookingForm, patientName: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={bookingForm.patientPhone}
                onChange={(e) => setBookingForm({...bookingForm, patientPhone: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={bookingForm.patientEmail}
                onChange={(e) => setBookingForm({...bookingForm, patientEmail: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Appointment Date"
                type="date"
                value={bookingForm.appointmentDate}
                onChange={(e) => setBookingForm({...bookingForm, appointmentDate: e.target.value})}
                InputProps={{ inputProps: { min: new Date().toISOString().split('T')[0] } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Time Slot</InputLabel>
                <Select
                  value={bookingForm.timeSlot}
                  onChange={(e) => setBookingForm({...bookingForm, timeSlot: e.target.value})}
                  label="Time Slot"
                >
                  {availableSlots.filter(slot => slot.available).map(slot => (
                    <MenuItem key={slot.id} value={slot.id}>
                      {slot.time} ({slot.type})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Visit Type</InputLabel>
                <Select
                  value={bookingForm.visitType}
                  onChange={(e) => setBookingForm({...bookingForm, visitType: e.target.value})}
                  label="Visit Type"
                >
                  <MenuItem value="Disease Consultation">Disease Consultation</MenuItem>
                  <MenuItem value="Report Review">Report Review</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={2}
                value={bookingForm.notes}
                onChange={(e) => setBookingForm({...bookingForm, notes: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setManualBookingDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleManualBookingSubmit}
            variant="contained"
            startIcon={<Add />}
          >
            Create Booking
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default AdminDashboard
