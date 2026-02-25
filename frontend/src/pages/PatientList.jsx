import React, { useState, useEffect } from 'react'
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Paper,
  Fade,
  useTheme,
  alpha,
  Avatar,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
} from '@mui/material'
import {
  Search,
  FilterList,
  Visibility,
  Edit,
  Delete,
  Person,
  Phone,
  Email,
  CalendarToday,
  LocalHospital,
  Refresh,
  Add,
  Warning,
} from '@mui/icons-material'
import axios from 'axios'
import { format, parseISO, differenceInYears } from 'date-fns'
import { useNavigate } from 'react-router-dom'

const PatientList = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [patients, setPatients] = useState([])
  const [filteredPatients, setFilteredPatients] = useState([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [bloodGroupFilter, setBloodGroupFilter] = useState('')
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchPatients()
  }, [])

  useEffect(() => {
    filterPatients()
  }, [patients, searchTerm, genderFilter, bloodGroupFilter])

  const fetchPatients = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/patients')
      setPatients(response.data)
    } catch (error) {
      setError('Error fetching patients')
      console.error('Error fetching patients:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterPatients = () => {
    let filtered = patients

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(patient =>
        patient.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.id?.toString().includes(searchTerm.toLowerCase()) ||
        patient.nicPassport?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Gender filter
    if (genderFilter) {
      filtered = filtered.filter(patient => patient.gender === genderFilter)
    }

    // Blood group filter
    if (bloodGroupFilter) {
      filtered = filtered.filter(patient => patient.bloodGroup === bloodGroupFilter)
    }

    setFilteredPatients(filtered)
  }

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A'
    try {
      return differenceInYears(new Date(), parseISO(dateOfBirth)) + ' years'
    } catch {
      return 'N/A'
    }
  }

  const handleViewPatient = (patient) => {
    navigate(`/patients/${patient.id}`)
  }

  const handleEditPatient = (patient) => {
    navigate(`/patients/${patient.id}/edit`)
  }

  const handleDeletePatient = (patient) => {
    setSelectedPatient(patient)
    setDeleteDialog(true)
  }

  const confirmDelete = async () => {
    if (!selectedPatient) return

    try {
      await axios.delete(`/api/patients/${selectedPatient.id}`)
      setSuccess('Patient deleted successfully')
      fetchPatients()
      setDeleteDialog(false)
      setSelectedPatient(null)
    } catch (error) {
      setError('Error deleting patient')
      console.error('Error deleting patient:', error)
    }
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const clearFilters = () => {
    setSearchTerm('')
    setGenderFilter('')
    setBloodGroupFilter('')
  }

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading patients...
            </Typography>
          </Paper>
        </Fade>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Fade in timeout={800}>
        <Card 
          sx={{ 
            borderRadius: 3,
            boxShadow: theme.shadows[8],
            overflow: 'visible'
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {/* Header */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 56, height: 56 }}>
                  <Person sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
                  <Typography variant="h4" component="h1" fontWeight="bold" color="primary.main">
                    Patient Management
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    View, search, and manage patient records
                  </Typography>
                </Box>
              </Box>
              
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/patient-registration')}
                sx={{ borderRadius: 2 }}
              >
                New Patient
              </Button>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
                {success}
              </Alert>
            )}

            {/* Search and Filters */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    placeholder="Search by name, ID, NIC, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      value={genderFilter}
                      onChange={(e) => setGenderFilter(e.target.value)}
                      label="Gender"
                    >
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="MALE">Male</MenuItem>
                      <MenuItem value="FEMALE">Female</MenuItem>
                      <MenuItem value="OTHER">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Blood Group</InputLabel>
                    <Select
                      value={bloodGroupFilter}
                      onChange={(e) => setBloodGroupFilter(e.target.value)}
                      label="Blood Group"
                    >
                      <MenuItem value="">All</MenuItem>
                      {bloodGroups.map(group => (
                        <MenuItem key={group} value={group}>{group}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Box display="flex" gap={1}>
                    <Button
                      variant="outlined"
                      startIcon={<FilterList />}
                      onClick={clearFilters}
                      sx={{ flex: 1 }}
                    >
                      Clear Filters
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={fetchPatients}
                    >
                      Refresh
                    </Button>
                  </Box>
                </Grid>
              </Grid>
              
              <Box mt={2}>
                <Typography variant="body2" color="textSecondary">
                  Showing {filteredPatients.length} of {patients.length} patients
                </Typography>
              </Box>
            </Paper>

            {/* Patient Table */}
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Patient ID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Age / DOB</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Contact</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Blood Group</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Last Visit</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPatients
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((patient) => (
                    <TableRow key={patient.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          #{patient.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                            {patient.fullName?.charAt(0)?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {patient.fullName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {patient.nicPassport}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {calculateAge(patient.dateOfBirth)}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {patient.dateOfBirth ? format(parseISO(patient.dateOfBirth), 'dd MMM yyyy') : 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Phone fontSize="small" color="action" />
                          <Typography variant="body2">
                            {patient.contactNumber}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Email fontSize="small" color="action" />
                          <Typography variant="body2">
                            {patient.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={patient.bloodGroup}
                          size="small"
                          color="error"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {patient.lastVisitDate ? format(parseISO(patient.lastVisitDate), 'dd MMM yyyy') : 'No visits'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Profile">
                            <IconButton
                              size="small"
                              onClick={() => handleViewPatient(patient)}
                              color="primary"
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Patient">
                            <IconButton
                              size="small"
                              onClick={() => handleEditPatient(patient)}
                              color="info"
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Patient">
                            <IconButton
                              size="small"
                              onClick={() => handleDeletePatient(patient)}
                              color="error"
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredPatients.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Patients per page"
            />

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog} maxWidth="sm" fullWidth>
              <DialogTitle>
                <Box display="flex" alignItems="center" gap={2}>
                  <Warning color="error" />
                  <Typography variant="h6" fontWeight="bold" color="error">
                    Delete Patient
                  </Typography>
                </Box>
              </DialogTitle>
              <DialogContent>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This action cannot be undone. All patient data including medical records, appointments, and billing information will be permanently deleted.
                </Alert>
                <Typography variant="body1">
                  Are you sure you want to delete patient:
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="primary" mt={1}>
                  {selectedPatient?.fullName} (ID: #{selectedPatient?.id})
                </Typography>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setDeleteDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={confirmDelete}
                  variant="contained"
                  color="error"
                  startIcon={<Delete />}
                >
                  Delete Patient
                </Button>
              </DialogActions>
            </Dialog>
          </CardContent>
        </Card>
      </Fade>
    </Container>
  )
}

export default PatientList
