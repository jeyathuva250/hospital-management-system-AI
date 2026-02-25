import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
  Alert,
  Fade,
  useTheme,
  alpha,
  Divider,
  Paper,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Tooltip,
  LinearProgress,
} from '@mui/material'
import {
  Person,
  Phone,
  Email,
  Home,
  CalendarToday,
  LocalHospital,
  Assignment,
  Save,
  Clear,
  ArrowBack,
  Info,
  Edit,
} from '@mui/icons-material'
import axios from 'axios'
import { format } from 'date-fns'

const PatientUpdate = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const { id } = useParams()
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [originalData, setOriginalData] = useState(null)
  
  const [formData, setFormData] = useState({
    fullName: '',
    nicPassport: '',
    dateOfBirth: '',
    gender: '',
    contactNumber: '',
    email: '',
    address: '',
    emergencyContactPerson: '',
    emergencyContactNumber: '',
    bloodGroup: '',
    allergies: '',
    existingMedicalConditions: '',
    registrationDate: format(new Date(), 'yyyy-MM-dd')
  })

  const [errors, setErrors] = useState({})

  const steps = [
    'Personal Information',
    'Contact Details',
    'Medical Information',
    'Review & Update'
  ]

  useEffect(() => {
    if (id) {
      fetchPatientData()
    }
  }, [id])

  const fetchPatientData = async () => {
    try {
      setInitialLoading(true)
      const response = await axios.get(`/api/patients/${id}`)
      const patientData = response.data
      
      // Format the date for the input field
      const formattedData = {
        ...patientData,
        dateOfBirth: patientData.dateOfBirth ? format(parseISO(patientData.dateOfBirth), 'yyyy-MM-dd') : '',
        registrationDate: patientData.registrationDate ? format(parseISO(patientData.registrationDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
      }
      
      setFormData(formattedData)
      setOriginalData(formattedData)
    } catch (error) {
      setError('Error fetching patient data')
      console.error('Error fetching patient data:', error)
    } finally {
      setInitialLoading(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required'
    if (!formData.nicPassport.trim()) newErrors.nicPassport = 'NIC/Passport number is required'
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required'
    if (!formData.gender) newErrors.gender = 'Gender is required'
    if (!formData.contactNumber.trim()) newErrors.contactNumber = 'Contact number is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!formData.address.trim()) newErrors.address = 'Address is required'
    if (!formData.emergencyContactPerson.trim()) newErrors.emergencyContactPerson = 'Emergency contact person is required'
    if (!formData.emergencyContactNumber.trim()) newErrors.emergencyContactNumber = 'Emergency contact number is required'
    if (!formData.bloodGroup) newErrors.bloodGroup = 'Blood group is required'

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }

    // Phone validation
    const phoneRegex = /^[0-9]{10}$/
    if (formData.contactNumber && !phoneRegex.test(formData.contactNumber.replace(/[^0-9]/g, ''))) {
      newErrors.contactNumber = 'Invalid phone number (10 digits required)'
    }
    if (formData.emergencyContactNumber && !phoneRegex.test(formData.emergencyContactNumber.replace(/[^0-9]/g, ''))) {
      newErrors.emergencyContactNumber = 'Invalid emergency contact number (10 digits required)'
    }

    // NIC validation (Sri Lankan format)
    const nicRegex = /^[0-9]{9}[vVxX]$|^[0-9]{12}$/
    if (formData.nicPassport && !nicRegex.test(formData.nicPassport.replace(/[^0-9vVxX]/g, ''))) {
      newErrors.nicPassport = 'Invalid NIC format (9 digits + V/X or 12 digits)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
    
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors({
        ...errors,
        [field]: ''
      })
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      setError('Please fix the errors in the form')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await axios.put(`/api/patients/${id}`, formData)
      setSuccess('Patient information updated successfully!')
      // Navigate back to patient profile after successful update
      setTimeout(() => {
        navigate(`/patients/${id}`)
      }, 2000)
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating patient information')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate(`/patients/${id}`)
  }

  const handleReset = () => {
    if (originalData) {
      setFormData(originalData)
      setErrors({})
      setError('')
      setSuccess('')
    }
  }

  const hasChanges = () => {
    if (!originalData) return false
    return JSON.stringify(formData) !== JSON.stringify(originalData)
  }

  const handleNext = () => {
    // Validate current step before proceeding
    let stepValid = false
    
    switch (activeStep) {
      case 0:
        stepValid = formData.fullName && formData.nicPassport && formData.dateOfBirth && formData.gender
        break
      case 1:
        stepValid = formData.contactNumber && formData.email && formData.address && 
                   formData.emergencyContactPerson && formData.emergencyContactNumber
        break
      case 2:
        stepValid = formData.bloodGroup
        break
      case 3:
        stepValid = true // Review step doesn't need validation
        break
    }

    if (stepValid || activeStep === 3) {
      setActiveStep((prevStep) => prevStep + 1)
    } else {
      setError('Please fill in all required fields before proceeding')
    }
  }

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1)
    setError('')
  }

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={formData.fullName}
                onChange={handleInputChange('fullName')}
                error={!!errors.fullName}
                helperText={errors.fullName}
                required
                InputProps={{
                  startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="NIC / Passport Number"
                value={formData.nicPassport}
                onChange={handleInputChange('nicPassport')}
                error={!!errors.nicPassport}
                helperText={errors.nicPassport || "Format: 123456789V or 200012345678"}
                required
                InputProps={{
                  startAdornment: <Assignment sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleInputChange('dateOfBirth')}
                error={!!errors.dateOfBirth}
                helperText={errors.dateOfBirth}
                required
                InputProps={{
                  startAdornment: <CalendarToday sx={{ mr: 1, color: 'text.secondary' }} />,
                  inputProps: { max: format(new Date(), 'yyyy-MM-dd') }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.gender}>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={formData.gender}
                  onChange={handleInputChange('gender')}
                  label="Gender"
                >
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        )
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Contact Number"
                value={formData.contactNumber}
                onChange={handleInputChange('contactNumber')}
                error={!!errors.contactNumber}
                helperText={errors.contactNumber || "Format: 07XXXXXXXX"}
                required
                InputProps={{
                  startAdornment: <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                error={!!errors.email}
                helperText={errors.email}
                required
                InputProps={{
                  startAdornment: <Email sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={formData.address}
                onChange={handleInputChange('address')}
                error={!!errors.address}
                helperText={errors.address}
                required
                InputProps={{
                  startAdornment: <Home sx={{ mr: 1, color: 'text.secondary', alignSelf: 'flex-start', mt: 2 }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Emergency Contact Person"
                value={formData.emergencyContactPerson}
                onChange={handleInputChange('emergencyContactPerson')}
                error={!!errors.emergencyContactPerson}
                helperText={errors.emergencyContactPerson}
                required
                InputProps={{
                  startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Emergency Contact Number"
                value={formData.emergencyContactNumber}
                onChange={handleInputChange('emergencyContactNumber')}
                error={!!errors.emergencyContactNumber}
                helperText={errors.emergencyContactNumber || "Format: 07XXXXXXXX"}
                required
                InputProps={{
                  startAdornment: <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
          </Grid>
        )
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required error={!!errors.bloodGroup}>
                <InputLabel>Blood Group</InputLabel>
                <Select
                  value={formData.bloodGroup}
                  onChange={handleInputChange('bloodGroup')}
                  label="Blood Group"
                >
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Registration Date"
                type="date"
                value={formData.registrationDate}
                onChange={handleInputChange('registrationDate')}
                disabled
                InputProps={{
                  startAdornment: <CalendarToday sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Allergies"
                multiline
                rows={3}
                value={formData.allergies}
                onChange={handleInputChange('allergies')}
                placeholder="List any known allergies (e.g., Penicillin, Peanuts, etc.)"
                helperText="Leave empty if no known allergies"
                InputProps={{
                  startAdornment: <LocalHospital sx={{ mr: 1, color: 'text.secondary', alignSelf: 'flex-start', mt: 2 }} />
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Existing Medical Conditions"
                multiline
                rows={3}
                value={formData.existingMedicalConditions}
                onChange={handleInputChange('existingMedicalConditions')}
                placeholder="List any existing medical conditions (e.g., Diabetes, Hypertension, etc.)"
                helperText="Leave empty if no existing conditions"
                InputProps={{
                  startAdornment: <LocalHospital sx={{ mr: 1, color: 'text.secondary', alignSelf: 'flex-start', mt: 2 }} />
                }}
              />
            </Grid>
          </Grid>
        )
      case 3:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="h6" fontWeight="bold" mb={1}>
                Review Patient Information
              </Typography>
              <Typography variant="body2">
                Please review all the information below before updating. Click "Back" to make changes.
              </Typography>
              {hasChanges() && (
                <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
                  <strong>Note:</strong> Changes have been made to the original data.
                </Typography>
              )}
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" fontWeight="bold" mb={1}>
                    Personal Information
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> {formData.fullName}</Typography>
                  <Typography variant="body2"><strong>NIC/Passport:</strong> {formData.nicPassport}</Typography>
                  <Typography variant="body2"><strong>Date of Birth:</strong> {formData.dateOfBirth}</Typography>
                  <Typography variant="body2"><strong>Gender:</strong> {formData.gender}</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" fontWeight="bold" mb={1}>
                    Contact Information
                  </Typography>
                  <Typography variant="body2"><strong>Contact:</strong> {formData.contactNumber}</Typography>
                  <Typography variant="body2"><strong>Email:</strong> {formData.email}</Typography>
                  <Typography variant="body2"><strong>Address:</strong> {formData.address}</Typography>
                  <Typography variant="body2"><strong>Emergency:</strong> {formData.emergencyContactPerson} ({formData.emergencyContactNumber})</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" fontWeight="bold" mb={1}>
                    Medical Information
                  </Typography>
                  <Typography variant="body2"><strong>Blood Group:</strong> {formData.bloodGroup}</Typography>
                  <Typography variant="body2"><strong>Allergies:</strong> {formData.allergies || 'None'}</Typography>
                  <Typography variant="body2"><strong>Medical Conditions:</strong> {formData.existingMedicalConditions || 'None'}</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="primary" fontWeight="bold" mb={1}>
                    Registration Details
                  </Typography>
                  <Typography variant="body2"><strong>Registration Date:</strong> {formData.registrationDate}</Typography>
                  <Typography variant="body2"><strong>Patient ID:</strong> #{id}</Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )
      default:
        return null
    }
  }

  if (initialLoading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Fade in>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="h6" color="textSecondary">
              Loading patient data...
            </Typography>
          </Paper>
        </Fade>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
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
            <Box display="flex" alignItems="center" gap={2} mb={4}>
              <IconButton onClick={handleCancel}>
                <ArrowBack />
              </IconButton>
              <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 56, height: 56 }}>
                <Edit sx={{ fontSize: 28 }} />
              </Avatar>
              <Box flexGrow={1}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary.main">
                  Update Patient Information
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Edit details for {originalData?.fullName} (ID: #{id})
                </Typography>
              </Box>
            </Box>

            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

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

            <Box mb={4}>
              {renderStepContent(activeStep)}
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Button
                  onClick={handleReset}
                  variant="outlined"
                  startIcon={<Clear />}
                  sx={{ mr: 2 }}
                  disabled={!hasChanges()}
                >
                  Reset Changes
                </Button>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  startIcon={<ArrowBack />}
                >
                  Back
                </Button>
              </Box>
              
              <Box>
                <Button
                  onClick={handleCancel}
                  variant="outlined"
                  sx={{ mr: 2 }}
                >
                  Cancel
                </Button>
                {activeStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={loading || !hasChanges()}
                    startIcon={loading ? <></> : <Save />}
                    sx={{ minWidth: 150 }}
                  >
                    {loading ? 'Updating...' : 'Update Patient'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    variant="contained"
                    color="primary"
                    endIcon={<Info />}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Fade>
    </Container>
  )
}

export default PatientUpdate
