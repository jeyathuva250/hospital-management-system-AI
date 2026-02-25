package com.hospital.service.impl;

import com.hospital.dto.request.PrescriptionRequest;
import com.hospital.dto.response.PrescriptionResponse;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Appointment;
import com.hospital.model.Doctor;
import com.hospital.model.Patient;
import com.hospital.model.Prescription;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PrescriptionRepository;
import com.hospital.service.PrescriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Override
    @Transactional
    public PrescriptionResponse createPrescription(PrescriptionRequest request) {
        Appointment appointment = appointmentRepository.findActiveById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));

        Doctor doctor = doctorRepository.findActiveById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));

        Patient patient = patientRepository.findActiveById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Prescription prescription = new Prescription();
        mapRequestToEntity(request, prescription);
        prescription.setAppointment(appointment);
        prescription.setDoctor(doctor);
        prescription.setPatient(patient);

        Prescription savedPrescription = prescriptionRepository.save(prescription);
        return mapEntityToResponse(savedPrescription);
    }

    @Override
    @Transactional
    public PrescriptionResponse updatePrescription(Long id, PrescriptionRequest request) {
        Prescription prescription = prescriptionRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription", "id", id));

        mapRequestToEntity(request, prescription);

        if (!prescription.getAppointment().getId().equals(request.getAppointmentId())) {
            Appointment appointment = appointmentRepository.findActiveById(request.getAppointmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));
            prescription.setAppointment(appointment);
        }

        if (!prescription.getDoctor().getId().equals(request.getDoctorId())) {
            Doctor doctor = doctorRepository.findActiveById(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));
            prescription.setDoctor(doctor);
        }

        if (!prescription.getPatient().getId().equals(request.getPatientId())) {
            Patient patient = patientRepository.findActiveById(request.getPatientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));
            prescription.setPatient(patient);
        }

        Prescription updatedPrescription = prescriptionRepository.save(prescription);
        return mapEntityToResponse(updatedPrescription);
    }

    @Override
    public PrescriptionResponse getPrescriptionById(Long id) {
        Prescription prescription = prescriptionRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription", "id", id));
        return mapEntityToResponse(prescription);
    }

    @Override
    public List<PrescriptionResponse> getPrescriptionsByPatientId(Long patientId) {
        return prescriptionRepository.findByPatientId(patientId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<PrescriptionResponse> getPrescriptionsByDoctorId(Long doctorId) {
        return prescriptionRepository.findByDoctorId(doctorId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public PrescriptionResponse getPrescriptionByAppointmentId(Long appointmentId) {
        Prescription prescription = prescriptionRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription", "appointmentId", appointmentId));
        return mapEntityToResponse(prescription);
    }

    @Override
    @Transactional
    public void deletePrescription(Long id) {
        Prescription prescription = prescriptionRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription", "id", id));
        prescription.setDeleted(true);
        prescriptionRepository.save(prescription);
    }

    private void mapRequestToEntity(PrescriptionRequest request, Prescription prescription) {
        prescription.setDiagnosis(request.getDiagnosis());
        prescription.setMedicineName(request.getMedicineName());
        prescription.setDosage(request.getDosage());
        prescription.setFrequency(request.getFrequency());
        prescription.setStartDate(request.getStartDate());
        prescription.setEndDate(request.getEndDate());
        prescription.setInstructions(request.getInstructions());
        prescription.setNotes(request.getNotes());
    }

    private PrescriptionResponse mapEntityToResponse(Prescription prescription) {
        PrescriptionResponse response = new PrescriptionResponse();
        response.setId(prescription.getId());
        response.setAppointmentId(prescription.getAppointment().getId());
        response.setDoctorId(prescription.getDoctor().getId());
        response.setDoctorName(prescription.getDoctor().getFullName());
        response.setPatientId(prescription.getPatient().getId());
        response.setPatientName(prescription.getPatient().getFullName());
        response.setDiagnosis(prescription.getDiagnosis());
        response.setMedicineName(prescription.getMedicineName());
        response.setDosage(prescription.getDosage());
        response.setFrequency(prescription.getFrequency());
        response.setStartDate(prescription.getStartDate());
        response.setEndDate(prescription.getEndDate());
        response.setInstructions(prescription.getInstructions());
        response.setNotes(prescription.getNotes());
        response.setCreatedAt(prescription.getCreatedAt());
        response.setUpdatedAt(prescription.getUpdatedAt());
        return response;
    }
}
