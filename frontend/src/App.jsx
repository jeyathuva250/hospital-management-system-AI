import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PatientDashboard from './pages/PatientDashboard'
import AdminDashboard from './pages/AdminDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import Patients from './pages/Patients'
import PatientRegistration from './pages/PatientRegistration'
import PatientList from './pages/PatientList'
import PatientProfile from './pages/PatientProfile'
import PatientUpdate from './pages/PatientUpdate'
import PatientDelete from './pages/PatientDelete'
import Doctors from './pages/Doctors'
import Departments from './pages/Departments'
import Appointments from './pages/Appointments'
import MedicalRecords from './pages/MedicalRecords'
import Billing from './pages/Billing'
import Profile from './pages/Profile'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        Loading...
      </Box>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      <Route path="/" element={<Navigate to="/dashboard" />} />

      <Route path="/" element={<Layout />}>
        {/* Role-based dashboard routes */}
        <Route 
          path="dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_RECEPTIONIST']}>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="patient-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_PATIENT']}>
              <PatientDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="doctor-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_DOCTOR']}>
              <DoctorDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Role-based access to other pages */}
        <Route 
          path="patients" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST', 'ROLE_DOCTOR']}>
              <PatientList />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="patient-registration" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST']}>
              <PatientRegistration />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="patients/:id" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST', 'ROLE_DOCTOR']}>
              <PatientProfile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="patients/:id/edit" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST']}>
              <PatientUpdate />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="patients/:id/delete" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <PatientDelete />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="doctors" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST', 'ROLE_PATIENT']}>
              <Doctors />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="departments" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST', 'ROLE_PATIENT']}>
              <Departments />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="appointments" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST', 'ROLE_DOCTOR', 'ROLE_PATIENT']}>
              <Appointments />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="medical-records" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_DOCTOR']}>
              <MedicalRecords />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="billing" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTIONIST']}>
              <Billing />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  )
}

export default App
