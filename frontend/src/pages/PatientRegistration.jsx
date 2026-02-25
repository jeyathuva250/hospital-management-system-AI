import React, { useState } from 'react'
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
  Refresh,
  Info,
} from '@mui/icons-material'
import axios from 'axios'
import { format } from 'date-fns'

const PatientRegistration = () => {
  const theme = useTheme()
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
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
    'Review & Submit'
  ]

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
      const response = await axios.post('/api/patients', formData)
      setSuccess('Patient registered successfully!')
      handleReset()
      setActiveStep(0)
    } catch (error) {
      setError(error.response?.data?.message || 'Error registering patient')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({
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
    setErrors({})
    setError('')
    setSuccess('')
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
                Please review all the information below before submitting. Click "Back" to make changes.
              </Typography>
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
                  <Typography variant="body2"><strong>Status:</strong> New Patient</Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )
      default:
        return null
    }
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
            <Box display="flex" alignItems="center" gap={2} mb={4}>
              <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 56, height: 56 }}>
                <Person sx={{ fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary.main">
                  Patient Registration
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Register a new patient in the hospital management system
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
                  startIcon={<Refresh />}
                  sx={{ mr: 2 }}
                >
                  Reset Form
                </Button>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  startIcon={<Clear />}
                >
                  Back
                </Button>
              </Box>
              
              <Box>
                {activeStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <></> : <Save />}
                    sx={{ minWidth: 150 }}
                  >
                    {loading ? 'Registering...' : 'Register Patient'}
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

export default PatientRegistration
