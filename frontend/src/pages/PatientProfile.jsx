import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Avatar,
  Chip,
  Button,
  Paper,
  Fade,
  useTheme,
  alpha,
  Divider,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material'
import {
  Person,
  Phone,
  Email,
  Home,
  CalendarToday,
  LocalHospital,
  Edit,
  ArrowBack,
  Download,
  Print,
  Assignment,
  MedicalServices,
  Event,
  Receipt,
  FileDownload,
  Visibility,
  Medication,
  Assessment,
} from '@mui/icons-material'
import axios from 'axios'
import { format, parseISO, differenceInYears } from 'date-fns'

const PatientProfile = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [patient, setPatient] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [medicalRecords, setMedicalRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [bills, setBills] = useState([])
  const [activeTab, setActiveTab] = useState(0)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [documentDialog, setDocumentDialog] = useState(false)

  useEffect(() => {
    if (id) {
      fetchPatientData()
    }
  }, [id])

  const fetchPatientData = async () => {
    try {
      setLoading(true)
      const [patientRes, appointmentsRes, medicalRes, prescriptionsRes, billsRes] = await Promise.all([
        axios.get(`/api/patients/${id}`),
        axios.get(`/api/appointments/patient/${id}`),
        axios.get(`/api/medical-records/patient/${id}`),
        axios.get(`/api/prescriptions/patient/${id}`),
        axios.get(`/api/bills/patient/${id}`)
      ])

      setPatient(patientRes.data)
      setAppointments(appointmentsRes.data)
      setMedicalRecords(medicalRes.data)
      setPrescriptions(prescriptionsRes.data)
      setBills(billsRes.data)
    } catch (error) {
      console.error('Error fetching patient data:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A'
    try {
      return differenceInYears(new Date(), parseISO(dateOfBirth)) + ' years'
    } catch {
      return 'N/A'
    }
  }

  const handleEditPatient = () => {
    navigate(`/patients/${id}/edit`)
  }

  const handleDownloadReport = (document) => {
    // Implementation for downloading documents
    console.log('Downloading document:', document)
  }

  const handlePrintReport = (document) => {
    // Implementation for printing documents
    window.print()
  }

  const handleViewDocument = (document) => {
    setSelectedDocument(document)
    setDocumentDialog(true)
  }

  const tabs = [
    { label: 'Personal Info', icon: <Person /> },
    { label: 'Appointments', icon: <Event /> },
    { label: 'Medical Records', icon: <Assessment /> },
    { label: 'Prescriptions', icon: <Medication /> },
    { label: 'Billing', icon: <Receipt /> },
  ]

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading patient profile...
            </Typography>
          </Paper>
        </Fade>
      </Container>
    )
  }

  if (!patient) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">
            Patient not found
          </Typography>
        </Paper>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Fade in timeout={800}>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={4}>
          <IconButton onClick={() => navigate('/patients')}>
            <ArrowBack />
          </IconButton>
          <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 64, height: 64 }}>
            {patient.fullName?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Box flexGrow={1}>
            <Typography variant="h4" component="h1" fontWeight="bold" color="primary.main">
              {patient.fullName}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Patient ID: #{patient.id} | NIC: {patient.nicPassport}
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={handleEditPatient}
            sx={{ borderRadius: 2 }}
          >
            Edit Patient
          </Button>
        </Box>

        {/* Tab Navigation */}
        <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[8] }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Grid container>
              {tabs.map((tab, index) => (
                <Grid item xs={12} sm key={index}>
                  <Button
                    fullWidth
                    onClick={() => setActiveTab(index)}
                    sx={{
                      py: 2,
                      px: 3,
                      borderBottom: activeTab === index ? 3 : 0,
                      borderBottomColor: activeTab === index ? theme.palette.primary.main : 'transparent',
                      color: activeTab === index ? theme.palette.primary.main : 'text.secondary',
                      backgroundColor: activeTab === index ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1)
                      }
                    }}
                    startIcon={tab.icon}
                  >
                    {tab.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Box>

          <CardContent sx={{ p: 4 }}>
            {/* Personal Information Tab */}
            {activeTab === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" mb={3} color="primary.main">
                      Personal Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Full Name</Typography>
                        <Typography variant="body1" fontWeight="bold">{patient.fullName}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Date of Birth</Typography>
                        <Typography variant="body1">{patient.dateOfBirth ? format(parseISO(patient.dateOfBirth), 'dd MMM yyyy') : 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Age</Typography>
                        <Typography variant="body1">{calculateAge(patient.dateOfBirth)}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Gender</Typography>
                        <Typography variant="body1">{patient.gender}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Blood Group</Typography>
                        <Chip label={patient.bloodGroup} color="error" size="small" />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">Registration Date</Typography>
                        <Typography variant="body1">{patient.registrationDate ? format(parseISO(patient.registrationDate), 'dd MMM yyyy') : 'N/A'}</Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" mb={3} color="primary.main">
                      Contact Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="textSecondary">Contact Number</Typography>
                        <Typography variant="body1">{patient.contactNumber}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="textSecondary">Email</Typography>
                        <Typography variant="body1">{patient.email}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="textSecondary">Address</Typography>
                        <Typography variant="body1">{patient.address}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="textSecondary">Emergency Contact</Typography>
                        <Typography variant="body1">{patient.emergencyContactPerson}</Typography>
                        <Typography variant="body2">{patient.emergencyContactNumber}</Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight="bold" mb={3} color="primary.main">
                      Medical Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary">Allergies</Typography>
                        <Typography variant="body1">{patient.allergies || 'None reported'}</Typography>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary">Existing Medical Conditions</Typography>
                        <Typography variant="body1">{patient.existingMedicalConditions || 'None reported'}</Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>
            )}

            {/* Appointments Tab */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={3}>
                  Appointment History
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Doctor</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {appointments.map((appointment) => (
                        <TableRow key={appointment.id} hover>
                          <TableCell>
                            {appointment.appointmentDate ? format(parseISO(appointment.appointmentDate), 'dd MMM yyyy') : 'N/A'}
                          </TableCell>
                          <TableCell>Dr. {appointment.doctorName}</TableCell>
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
                            <Tooltip title="View Details">
                              <IconButton size="small">
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* Medical Records Tab */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={3}>
                  Medical Records
                </Typography>
                <List>
                  {medicalRecords.map((record) => (
                    <ListItem key={record.id} divider>
                      <ListItemText
                        primary={`${format(parseISO(record.recordDate), 'dd MMM yyyy')} - Dr. ${record.doctorName}`}
                        secondary={
                          <>
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                              <strong>Diagnosis:</strong> {record.diagnosis}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Symptoms:</strong> {record.symptoms}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Treatment:</strong> {record.treatment}
                            </Typography>
                          </>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton size="small" onClick={() => handleViewDocument(record)}>
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Download">
                            <IconButton size="small" onClick={() => handleDownloadReport(record)}>
                              <FileDownload fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Print">
                            <IconButton size="small" onClick={() => handlePrintReport(record)}>
                              <Print fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Prescriptions Tab */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={3}>
                  Prescriptions
                </Typography>
                <List>
                  {prescriptions.map((prescription) => (
                    <ListItem key={prescription.id} divider>
                      <ListItemText
                        primary={`${prescription.medication} - ${format(parseISO(prescription.prescribedDate), 'dd MMM yyyy')}`}
                        secondary={
                          <>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Dosage:</strong> {prescription.dosage}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Frequency:</strong> {prescription.frequency}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Duration:</strong> {prescription.duration}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              <strong>Instructions:</strong> {prescription.instructions}
                            </Typography>
                          </>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton size="small" onClick={() => handleViewDocument(prescription)}>
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Download">
                            <IconButton size="small" onClick={() => handleDownloadReport(prescription)}>
                              <FileDownload fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Print">
                            <IconButton size="small" onClick={() => handlePrintReport(prescription)}>
                              <Print fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Billing Tab */}
            {activeTab === 4 && (
              <Box>
                <Typography variant="h6" fontWeight="bold" mb={3}>
                  Billing History
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Bill ID</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {bills.map((bill) => (
                        <TableRow key={bill.id} hover>
                          <TableCell>#{bill.id}</TableCell>
                          <TableCell>{bill.billDate ? format(parseISO(bill.billDate), 'dd MMM yyyy') : 'N/A'}</TableCell>
                          <TableCell>{bill.description || 'Consultation Fee'}</TableCell>
                          <TableCell>LKR {bill.finalAmount?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell>
                            <Chip
                              label={bill.paymentStatus}
                              color={bill.paymentStatus === 'PAID' ? 'success' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Download Receipt">
                              <IconButton size="small" onClick={() => handleDownloadReport(bill)}>
                                <FileDownload fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      </Fade>

      {/* Document View Dialog */}
      <Dialog open={documentDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Document Details
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedDocument && (
            <Box>
              <Typography variant="body1" paragraph>
                {selectedDocument.diagnosis || selectedDocument.medication || 'Document Details'}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="textSecondary">
                Date: {selectedDocument.recordDate || selectedDocument.prescribedDate || selectedDocument.billDate ? 
                  format(parseISO(selectedDocument.recordDate || selectedDocument.prescribedDate || selectedDocument.billDate), 'dd MMM yyyy') : 'N/A'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDocumentDialog(false)}>Close</Button>
          <Button onClick={() => handleDownloadReport(selectedDocument)} startIcon={<Download />}>
            Download
          </Button>
          <Button onClick={() => handlePrintReport(selectedDocument)} startIcon={<Print />}>
            Print
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default PatientProfile
