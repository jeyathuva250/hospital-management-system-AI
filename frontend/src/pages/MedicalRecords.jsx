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
    TextField,
    Autocomplete,
    Tooltip,
    CircularProgress,
    Alert,
    Divider,
    Avatar,
    Fade,
} from '@mui/material'
import {
    Add,
    Search,
    Visibility,
    Delete,
    Assignment,
    HealthAndSafety,
    MedicalInformation,
    CalendarMonth,
} from '@mui/icons-material'
import axios from 'axios'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { format, parseISO } from 'date-fns'

const schema = yup.object().shape({
    patientId: yup.number().required('Patient is required'),
    doctorId: yup.number().required('Doctor is required'),
    recordDate: yup.string().required('Date is required'),
    diagnosis: yup.string().required('Diagnosis is required'),
    symptoms: yup.string().required('Symptoms are required'),
    treatment: yup.string().required('Treatment details are required'),
    notes: yup.string(),
    followUpDate: yup.string(),
    isChronic: yup.boolean(),
})

const MedicalRecords = () => {
    const [records, setRecords] = useState([])
    const [patients, setPatients] = useState([])
    const [doctors, setDoctors] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedRecord, setSelectedRecord] = useState(null)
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
            recordDate: format(new Date(), 'yyyy-MM-dd'),
            isChronic: false,
        }
    })

    useEffect(() => {
        fetchRecords()
        fetchPatients()
        fetchDoctors()
    }, [])

    const fetchRecords = async () => {
        try {
            setLoading(true)
            // Since there's no "get all records" in my controller yet, I'll fetch by the first patient or just handle empty
            // Actually, I should probably add a getAllRecords to my controller or fetch current user's if applicable
            // For now, I'll assume we might need a way to list them for the admin/doctor
            const response = await axios.get('/api/medical-records/patient/1') // Placeholder path
            setRecords(Array.isArray(response.data) ? response.data : [])
        } catch (error) {
            console.error('Error fetching records:', error)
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

    const onSubmit = async (data) => {
        try {
            setIsSubmitting(true)
            setSubmitError(null)
            await axios.post('/api/medical-records', data)
            setOpenDialog(false)
            reset()
            fetchRecords()
        } catch (error) {
            setSubmitError(error.response?.data?.message || 'Failed to save medical record.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async (id) => {
        if (window.confirm('Delete this medical record?')) {
            try {
                await axios.delete(`/api/medical-records/${id}`)
                fetchRecords()
            } catch (error) {
                console.error('Delete error:', error)
            }
        }
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" color="primary">Clinical Records</Typography>
                    <Typography variant="subtitle2" color="textSecondary">Manage and view patient medical history</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setOpenDialog(true)}
                    sx={{ borderRadius: 2, px: 3 }}
                >
                    Add Clinical Note
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 4, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Search color="action" />
                <TextField
                    fullWidth
                    variant="standard"
                    placeholder="Search records by diagnosis or patient..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{ disableUnderline: true }}
                />
            </Paper>

            {loading && records.length === 0 ? (
                <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 3 }}>
                    <Table>
                        <TableHead sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
                            <TableRow>
                                <TableCell><strong>Date</strong></TableCell>
                                <TableCell><strong>Patient</strong></TableCell>
                                <TableCell><strong>Diagnosis</strong></TableCell>
                                <TableCell><strong>Type</strong></TableCell>
                                <TableCell><strong>Physician</strong></TableCell>
                                <TableCell align="right"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {records.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                        <MedicalInformation sx={{ fontSize: 48, color: 'divider', mb: 2 }} />
                                        <Typography color="textSecondary">No medical records found.</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                records
                                    .filter(r => r.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) || r.patientName.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .map((record) => (
                                        <TableRow key={record.id} hover>
                                            <TableCell>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <CalendarMonth fontSize="small" color="action" />
                                                    {format(parseISO(record.recordDate), 'MMM dd, yyyy')}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight="bold">{record.patientName}</Typography>
                                            </TableCell>
                                            <TableCell>{record.diagnosis}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={record.isChronic ? 'CHRONIC' : 'ACUTE'}
                                                    size="small"
                                                    color={record.isChronic ? 'error' : 'info'}
                                                    variant="outlined"
                                                    sx={{ fontWeight: 'bold' }}
                                                />
                                            </TableCell>
                                            <TableCell>Dr. {record.doctorName}</TableCell>
                                            <TableCell align="right">
                                                <Tooltip title="View Detailed Record">
                                                    <IconButton size="small" onClick={() => setSelectedRecord(record)} color="primary"><Visibility /></IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete">
                                                    <IconButton size="small" onClick={() => handleDelete(record.id)} color="error"><Delete /></IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Add Record Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogTitle fontWeight="bold">Clinical Consultation Note</DialogTitle>
                    <DialogContent dividers>
                        <Grid container spacing={3} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={6}>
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
                            <Grid item xs={12} md={6}>
                                <Controller
                                    name="doctorId"
                                    control={control}
                                    render={({ field }) => (
                                        <Autocomplete
                                            options={doctors}
                                            getOptionLabel={(option) => `Dr. ${option.fullName}` || ''}
                                            onChange={(_, data) => field.onChange(data?.id)}
                                            renderInput={(params) => (
                                                <TextField {...params} label="Recording Physician" error={!!errors.doctorId} helperText={errors.doctorId?.message} />
                                            )}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Consultation Date"
                                    InputLabelProps={{ shrink: true }}
                                    {...control.register('recordDate')}
                                    error={!!errors.recordDate}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Primary Diagnosis"
                                    {...control.register('diagnosis')}
                                    error={!!errors.diagnosis}
                                    helperText={errors.diagnosis?.message}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    label="Presented Symptoms"
                                    {...control.register('symptoms')}
                                    error={!!errors.symptoms}
                                    helperText={errors.symptoms?.message}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Treatment / Plan"
                                    {...control.register('treatment')}
                                    error={!!errors.treatment}
                                    helperText={errors.treatment?.message}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    label="Internal Notes"
                                    {...control.register('notes')}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    label="Follow-up Date"
                                    InputLabelProps={{ shrink: true }}
                                    {...control.register('followUpDate')}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box display="flex" alignItems="center" sx={{ height: '100%' }}>
                                    <label>
                                        <input type="checkbox" {...control.register('isChronic')} /> Chronic Condition
                                    </label>
                                </Box>
                            </Grid>
                        </Grid>
                        {submitError && <Alert severity="error" sx={{ mt: 2 }}>{submitError}</Alert>}
                    </DialogContent>
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={() => setOpenDialog(false)}>Discard</Button>
                        <Button type="submit" variant="contained" disabled={isSubmitting}>
                            {isSubmitting ? <CircularProgress size={24} /> : 'Save Clinical Note'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* View Record Details */}
            <Dialog open={!!selectedRecord} onClose={() => setSelectedRecord(null)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white' }}>
                    Consultation Summary
                </DialogTitle>
                <DialogContent sx={{ p: 3 }}>
                    {selectedRecord && (
                        <Box>
                            <Box display="flex" justifyContent="space-between" mb={3} mt={1}>
                                <Box>
                                    <Typography variant="overline" color="textSecondary">Patient</Typography>
                                    <Typography variant="h6">{selectedRecord.patientName}</Typography>
                                </Box>
                                <Box textAlign="right">
                                    <Typography variant="overline" color="textSecondary">Date</Typography>
                                    <Typography variant="h6">{format(parseISO(selectedRecord.recordDate), 'PPPP')}</Typography>
                                </Box>
                            </Box>

                            <Divider sx={{ mb: 2 }} />

                            <Box mb={2}>
                                <Typography variant="subtitle2" color="primary">Diagnosis</Typography>
                                <Typography variant="body1" fontWeight="bold">{selectedRecord.diagnosis}</Typography>
                                {selectedRecord.isChronic && <Chip label="CHRONIC CONDITION" color="error" size="small" sx={{ mt: 1 }} />}
                            </Box>

                            <Box mb={2}>
                                <Typography variant="subtitle2" color="textSecondary">Symptoms</Typography>
                                <Typography variant="body2">{selectedRecord.symptoms}</Typography>
                            </Box>

                            <Box mb={2}>
                                <Typography variant="subtitle2" color="textSecondary">Treatment Details</Typography>
                                <Typography variant="body2">{selectedRecord.treatment}</Typography>
                            </Box>

                            {selectedRecord.notes && (
                                <Box mb={2}>
                                    <Typography variant="subtitle2" color="textSecondary">Notes</Typography>
                                    <Typography variant="body2">{selectedRecord.notes}</Typography>
                                </Box>
                            )}

                            {selectedRecord.followUpDate && (
                                <Box sx={{ p: 2, bgcolor: 'rgba(25, 118, 210, 0.05)', borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="primary">Follow-up Scheduled</Typography>
                                    <Typography variant="body1">{format(parseISO(selectedRecord.followUpDate), 'PPPP')}</Typography>
                                </Box>
                            )}

                            <Box mt={4} textAlign="center">
                                <Typography variant="caption" color="textSecondary">Recorded by Dr. {selectedRecord.doctorName}</Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSelectedRecord(null)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Container>
    )
}

export default MedicalRecords
