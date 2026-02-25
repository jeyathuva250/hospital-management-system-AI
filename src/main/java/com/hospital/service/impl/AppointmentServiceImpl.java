package com.hospital.service.impl;

import com.hospital.dto.request.AppointmentRequest;
import com.hospital.dto.response.AppointmentResponse;
import com.hospital.exception.BadRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Appointment;
import com.hospital.model.Doctor;
import com.hospital.model.Patient;
import com.hospital.model.enums.AppointmentStatus;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentServiceImpl implements AppointmentService {
    
    @Autowired
    private AppointmentRepository appointmentRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Override
    @Transactional
    public AppointmentResponse createAppointment(AppointmentRequest appointmentRequest) {
        Patient patient = patientRepository.findActiveById(appointmentRequest.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", appointmentRequest.getPatientId()));
        
        Doctor doctor = doctorRepository.findActiveById(appointmentRequest.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", appointmentRequest.getDoctorId()));
        
        if (!isTimeSlotAvailable(doctor.getId(), appointmentRequest.getAppointmentDate(), appointmentRequest.getTimeSlot())) {
            throw new BadRequestException("This time slot is already booked for the selected doctor");
        }
        
        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(appointmentRequest.getAppointmentDate());
        appointment.setTimeSlot(appointmentRequest.getTimeSlot());
        appointment.setSymptoms(appointmentRequest.getSymptoms());
        appointment.setNotes(appointmentRequest.getNotes());
        appointment.setStatus(AppointmentStatus.BOOKED);
        
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToResponse(savedAppointment);
    }
    
    @Override
    @Transactional
    public AppointmentResponse updateAppointment(Long id, AppointmentRequest appointmentRequest) {
        Appointment appointment = appointmentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", id));
        
        if (appointmentRequest.getPatientId() != null) {
            Patient patient = patientRepository.findActiveById(appointmentRequest.getPatientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", appointmentRequest.getPatientId()));
            appointment.setPatient(patient);
        }
        
        if (appointmentRequest.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findActiveById(appointmentRequest.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", appointmentRequest.getDoctorId()));
            appointment.setDoctor(doctor);
        }
        
        if (appointmentRequest.getAppointmentDate() != null && appointmentRequest.getTimeSlot() != null) {
            if (!isTimeSlotAvailable(appointmentRequest.getDoctorId(), appointmentRequest.getAppointmentDate(), appointmentRequest.getTimeSlot())) {
                throw new BadRequestException("This time slot is already booked for the selected doctor");
            }
            appointment.setAppointmentDate(appointmentRequest.getAppointmentDate());
            appointment.setTimeSlot(appointmentRequest.getTimeSlot());
        }
        
        appointment.setSymptoms(appointmentRequest.getSymptoms());
        appointment.setNotes(appointmentRequest.getNotes());
        
        Appointment updatedAppointment = appointmentRepository.save(appointment);
        return mapEntityToResponse(updatedAppointment);
    }
    
    @Override
    public AppointmentResponse getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", id));
        return mapEntityToResponse(appointment);
    }
    
    @Override
    public List<AppointmentResponse> getAllAppointments() {
        List<Appointment> appointments = appointmentRepository.findActiveAppointments();
        return appointments.stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public List<AppointmentResponse> getAppointmentsByPatientId(Long patientId) {
        List<Appointment> appointments = appointmentRepository.findByPatientId(patientId);
        return appointments.stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public List<AppointmentResponse> getAppointmentsByDoctorId(Long doctorId) {
        List<Appointment> appointments = appointmentRepository.findByDoctorId(doctorId);
        return appointments.stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public List<AppointmentResponse> getUpcomingAppointments() {
        List<Appointment> appointments = appointmentRepository.findUpcomingAppointments(LocalDateTime.now());
        return appointments.stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    @Transactional
    public AppointmentResponse updateAppointmentStatus(Long id, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", id));
        appointment.setStatus(status);
        Appointment updatedAppointment = appointmentRepository.save(appointment);
        return mapEntityToResponse(updatedAppointment);
    }
    
    @Override
    @Transactional
    public void deleteAppointment(Long id) {
        Appointment appointment = appointmentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", id));
        appointment.setDeleted(true);
        appointmentRepository.save(appointment);
    }
    
    @Override
    public boolean isTimeSlotAvailable(Long doctorId, LocalDateTime appointmentDate, String timeSlot) {
        List<Appointment> conflictingAppointments = appointmentRepository.findConflictingAppointments(
                doctorId, appointmentDate, timeSlot);
        return conflictingAppointments.isEmpty();
    }
    
    private AppointmentResponse mapEntityToResponse(Appointment appointment) {
        AppointmentResponse response = new AppointmentResponse();
        response.setId(appointment.getId());
        response.setAppointmentDate(appointment.getAppointmentDate());
        response.setTimeSlot(appointment.getTimeSlot());
        response.setStatus(appointment.getStatus());
        response.setSymptoms(appointment.getSymptoms());
        response.setNotes(appointment.getNotes());
        response.setCreatedAt(appointment.getCreatedAt());
        response.setUpdatedAt(appointment.getUpdatedAt());
        
        if (appointment.getPatient() != null) {
            response.setPatientId(appointment.getPatient().getId());
            response.setPatientName(appointment.getPatient().getFullName());
        }
        
        if (appointment.getDoctor() != null) {
            response.setDoctorId(appointment.getDoctor().getId());
            response.setDoctorName(appointment.getDoctor().getFullName());
            response.setDoctorSpecialization(appointment.getDoctor().getSpecialization());
        }
        
        if (appointment.getPrescription() != null) {
            response.setPrescriptionId(appointment.getPrescription().getId());
        }
        
        if (appointment.getBill() != null) {
            response.setBillId(appointment.getBill().getId());
        }
        
        return response;
    }
}
