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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material'
import {
  MedicalServices,
  People,
  Event,
  Schedule,
  Add,
  Edit,
  Delete,
  Visibility,
  LocalHospital,
  Assessment,
  Medication,
  Notes,
  CheckCircle,
  Cancel,
  Person,
  CalendarToday,
  AccessTime,
  FileCopy,
  Save,
} from '@mui/icons-material'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'
import { format, parseISO, addMinutes } from 'date-fns'

const DoctorDashboard = () => {
  const theme = useTheme()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [medicalRecords, setMedicalRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [selectedPrescription, setSelectedPrescription] = useState(null)
  
  // Dialog states
  const [patientDetailsDialog, setPatientDetailsDialog] = useState(false)
  const [diagnosisDialog, setDiagnosisDialog] = useState(false)
  const [prescriptionDialog, setPrescriptionDialog] = useState(false)
  const [editDiagnosisDialog, setEditDiagnosisDialog] = useState(false)
  const [editPrescriptionDialog, setEditPrescriptionDialog] = useState(false)
  
  // Form states
  const [diagnosisForm, setDiagnosisForm] = useState({
    symptoms: '',
    diagnosis: '',
    notes: '',
    treatment: ''
  })
  
  const [prescriptionForm, setPrescriptionForm] = useState({
    medication: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  })

  useEffect(() => {
    fetchDoctorData()
  }, [])

  const fetchDoctorData = async () => {
    try {
      const [appointmentsRes, patientsRes, recordsRes, prescriptionsRes] = await Promise.all([
        axios.get(`/api/appointments/doctor/${user?.id}`),
        axios.get('/api/patients'),
        axios.get('/api/medical-records'),
        axios.get('/api/prescriptions')
      ])
      
      setAppointments(appointmentsRes.data)
      setPatients(patientsRes.data)
      setMedicalRecords(recordsRes.data)
      setPrescriptions(prescriptionsRes.data)
    } catch (error) {
      console.error('Error fetching doctor data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewPatientDetails = (appointment) => {
    const patient = patients.find(p => p.id === appointment.patientId)
    setSelectedPatient(patient)
    setSelectedAppointment(appointment)
    setPatientDetailsDialog(true)
  }

  const handleAddDiagnosis = (appointment) => {
    setSelectedAppointment(appointment)
    setSelectedPatient(patients.find(p => p.id === appointment.patientId))
    setDiagnosisDialog(true)
  }

  const handleSaveDiagnosis = async () => {
    try {
      await axios.post('/api/medical-records', {
        patientId: selectedPatient.id,
        doctorId: user?.id,
        appointmentId: selectedAppointment.id,
        symptoms: diagnosisForm.symptoms,
        diagnosis: diagnosisForm.diagnosis,
        notes: diagnosisForm.notes,
        treatment: diagnosisForm.treatment,
        recordDate: new Date().toISOString().split('T')[0]
      })
      
      fetchDoctorData()
      setDiagnosisDialog(false)
      setDiagnosisForm({
        symptoms: '',
        diagnosis: '',
        notes: '',
        treatment: ''
      })
    } catch (error) {
      console.error('Error saving diagnosis:', error)
    }
  }

  const handleAddPrescription = (appointment) => {
    setSelectedAppointment(appointment)
    setSelectedPatient(patients.find(p => p.id === appointment.patientId))
    setPrescriptionDialog(true)
  }

  const handleSavePrescription = async () => {
    try {
      await axios.post('/api/prescriptions', {
        patientId: selectedPatient.id,
        doctorId: user?.id,
        appointmentId: selectedAppointment.id,
        medication: prescriptionForm.medication,
        dosage: prescriptionForm.dosage,
        frequency: prescriptionForm.frequency,
        duration: prescriptionForm.duration,
        instructions: prescriptionForm.instructions,
        prescribedDate: new Date().toISOString().split('T')[0]
      })
      
      fetchDoctorData()
      setPrescriptionDialog(false)
      setPrescriptionForm({
        medication: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: ''
      })
    } catch (error) {
      console.error('Error saving prescription:', error)
    }
  }

  const handleEditDiagnosis = (record) => {
    setSelectedRecord(record)
    setDiagnosisForm({
      symptoms: record.symptoms,
      diagnosis: record.diagnosis,
      notes: record.notes,
      treatment: record.treatment
    })
    setEditDiagnosisDialog(true)
  }

  const handleUpdateDiagnosis = async () => {
    try {
      await axios.put(`/api/medical-records/${selectedRecord.id}`, diagnosisForm)
      fetchDoctorData()
      setEditDiagnosisDialog(false)
      setSelectedRecord(null)
    } catch (error) {
      console.error('Error updating diagnosis:', error)
    }
  }

  const handleDeleteDiagnosis = async (recordId) => {
    if (window.confirm('Are you sure you want to delete this diagnosis?')) {
      try {
        await axios.delete(`/api/medical-records/${recordId}`)
        fetchDoctorData()
      } catch (error) {
        console.error('Error deleting diagnosis:', error)
      }
    }
  }

  const handleEditPrescription = (prescription) => {
    setSelectedPrescription(prescription)
    setPrescriptionForm({
      medication: prescription.medication,
      dosage: prescription.dosage,
      frequency: prescription.frequency,
      duration: prescription.duration,
      instructions: prescription.instructions
    })
    setEditPrescriptionDialog(true)
  }

  const handleUpdatePrescription = async () => {
    try {
      await axios.put(`/api/prescriptions/${selectedPrescription.id}`, prescriptionForm)
      fetchDoctorData()
      setEditPrescriptionDialog(false)
      setSelectedPrescription(null)
    } catch (error) {
      console.error('Error updating prescription:', error)
    }
  }

  const handleDeletePrescription = async (prescriptionId) => {
    if (window.confirm('Are you sure you want to delete this prescription?')) {
      try {
        await axios.delete(`/api/prescriptions/${prescriptionId}`)
        fetchDoctorData()
      } catch (error) {
        console.error('Error deleting prescription:', error)
      }
    }
  }

  const getTodayAppointments = () => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.filter(apt => apt.appointmentDate === today)
  }

  const getPatientRecords = (patientId) => {
    return medicalRecords.filter(record => record.patientId === patientId)
  }

  const getPatientPrescriptions = (patientId) => {
    return prescriptions.filter(prescription => prescription.patientId === patientId)
  }

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading doctor dashboard...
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
                <MedicalServices sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
                  Welcome back, Dr. {user?.username}!
                </Typography>
                <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                  Doctor Dashboard - Manage your patients and appointments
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
                    <Schedule />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {getTodayAppointments().length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Today's Appointments</Typography>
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
                    <People />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {patients.length}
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
                  <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                    <Assessment />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {medicalRecords.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Medical Records</Typography>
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
                    <Medication />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {prescriptions.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Prescriptions</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Main Content */}
      <Fade in timeout={1200}>
        <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[4] }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            sx={{ borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}
          >
            <Tab label="Today's Schedule" />
            <Tab label="All Appointments" />
            <Tab label="Medical Records" />
            <Tab label="Prescriptions" />
          </Tabs>

          {/* Tab 0: Today's Schedule */}
          {activeTab === 0 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Today's Schedule
              </Typography>
              
              <Grid container spacing={2}>
                {getTodayAppointments().map(appointment => (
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
                          {appointment.patientName}
                        </Typography>
                        
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <AccessTime fontSize="small" />
                          <Typography variant="body2">
                            {appointment.timeSlot}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" color="textSecondary" mb={2}>
                          {appointment.visitType}
                        </Typography>
                        
                        <Box display="flex" gap={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleViewPatientDetails(appointment)}
                            startIcon={<Visibility />}
                          >
                            View Details
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleAddDiagnosis(appointment)}
                            startIcon={<Assessment />}
                          >
                            Add Diagnosis
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleAddPrescription(appointment)}
                            startIcon={<Medication />}
                          >
                            Prescription
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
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
                      <TableCell>Date</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.map(appointment => (
                      <TableRow key={appointment.id} hover>
                        <TableCell>#{appointment.id}</TableCell>
                        <TableCell>{appointment.patientName}</TableCell>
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
                          <Box display="flex" gap={1}>
                            <IconButton size="small" onClick={() => handleViewPatientDetails(appointment)}>
                              <Visibility fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => handleAddDiagnosis(appointment)}>
                              <Assessment fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => handleAddPrescription(appointment)}>
                              <Medication fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Tab 2: Medical Records */}
          {activeTab === 2 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Medical Records
              </Typography>
              
              <List>
                {medicalRecords.map(record => {
                  const patient = patients.find(p => p.id === record.patientId)
                  return (
                    <ListItem key={record.id} divider>
                      <ListItemText
                        primary={`${patient?.fullName} - ${format(parseISO(record.recordDate), 'MMM dd, yyyy')}`}
                        secondary={
                          <>
                            <Typography variant="body2" color="textSecondary">
                              Diagnosis: {record.diagnosis}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Symptoms: {record.symptoms}
                            </Typography>
                          </>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" gap={1}>
                          <IconButton size="small" onClick={() => handleEditDiagnosis(record)}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteDiagnosis(record.id)}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  )
                })}
              </List>
            </CardContent>
          )}

          {/* Tab 3: Prescriptions */}
          {activeTab === 3 && (
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Prescriptions
              </Typography>
              
              <List>
                {prescriptions.map(prescription => {
                  const patient = patients.find(p => p.id === prescription.patientId)
                  return (
                    <ListItem key={prescription.id} divider>
                      <ListItemText
                        primary={`${patient?.fullName} - ${prescription.medication}`}
                        secondary={
                          <>
                            <Typography variant="body2" color="textSecondary">
                              {prescription.dosage} - {prescription.frequency} for {prescription.duration}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              {format(parseISO(prescription.prescribedDate), 'MMM dd, yyyy')}
                            </Typography>
                          </>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" gap={1}>
                          <IconButton size="small" onClick={() => handleEditPrescription(prescription)}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeletePrescription(prescription.id)}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  )
                })}
              </List>
            </CardContent>
          )}
        </Card>
      </Fade>

      {/* Patient Details Dialog */}
      <Dialog open={patientDetailsDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Patient Details - {selectedPatient?.fullName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Email:</Typography>
              <Typography variant="body1">{selectedPatient?.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Phone:</Typography>
              <Typography variant="body1">{selectedPatient?.phone}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Date of Birth:</Typography>
              <Typography variant="body1">{selectedPatient?.dateOfBirth}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Gender:</Typography>
              <Typography variant="body1">{selectedPatient?.gender}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">Address:</Typography>
              <Typography variant="body1">{selectedPatient?.address}</Typography>
            </Grid>
          </Grid>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Medical History
          </Typography>
          
          <Typography variant="body2" color="textSecondary">
            Previous diagnoses and prescriptions for this patient
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPatientDetailsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Add Diagnosis Dialog */}
      <Dialog open={diagnosisDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Add Diagnosis - {selectedPatient?.fullName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Symptoms"
                multiline
                rows={3}
                value={diagnosisForm.symptoms}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, symptoms: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diagnosis"
                multiline
                rows={3}
                value={diagnosisForm.diagnosis}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, diagnosis: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Treatment Plan"
                multiline
                rows={2}
                value={diagnosisForm.treatment}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, treatment: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={2}
                value={diagnosisForm.notes}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, notes: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDiagnosisDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveDiagnosis} variant="contained" startIcon={<Save />}>
            Save Diagnosis
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Diagnosis Dialog */}
      <Dialog open={editDiagnosisDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Edit Diagnosis
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Symptoms"
                multiline
                rows={3}
                value={diagnosisForm.symptoms}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, symptoms: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diagnosis"
                multiline
                rows={3}
                value={diagnosisForm.diagnosis}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, diagnosis: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Treatment Plan"
                multiline
                rows={2}
                value={diagnosisForm.treatment}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, treatment: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={2}
                value={diagnosisForm.notes}
                onChange={(e) => setDiagnosisForm({...diagnosisForm, notes: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDiagnosisDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdateDiagnosis} variant="contained" startIcon={<Save />}>
            Update Diagnosis
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Prescription Dialog */}
      <Dialog open={prescriptionDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Add Prescription - {selectedPatient?.fullName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Medication"
                value={prescriptionForm.medication}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, medication: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dosage"
                value={prescriptionForm.dosage}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Frequency"
                value={prescriptionForm.frequency}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Duration"
                value={prescriptionForm.duration}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, duration: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instructions"
                multiline
                rows={3}
                value={prescriptionForm.instructions}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, instructions: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPrescriptionDialog(false)}>Cancel</Button>
          <Button onClick={handleSavePrescription} variant="contained" startIcon={<Save />}>
            Save Prescription
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Prescription Dialog */}
      <Dialog open={editPrescriptionDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Edit Prescription
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Medication"
                value={prescriptionForm.medication}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, medication: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dosage"
                value={prescriptionForm.dosage}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Frequency"
                value={prescriptionForm.frequency}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Duration"
                value={prescriptionForm.duration}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, duration: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instructions"
                multiline
                rows={3}
                value={prescriptionForm.instructions}
                onChange={(e) => setPrescriptionForm({...prescriptionForm, instructions: e.target.value})}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditPrescriptionDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdatePrescription} variant="contained" startIcon={<Save />}>
            Update Prescription
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default DoctorDashboard
