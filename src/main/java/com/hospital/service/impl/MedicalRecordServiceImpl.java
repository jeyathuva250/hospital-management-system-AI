package com.hospital.service.impl;

import com.hospital.dto.request.MedicalRecordRequest;
import com.hospital.dto.response.MedicalRecordResponse;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Doctor;
import com.hospital.model.MedicalRecord;
import com.hospital.model.Patient;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.service.MedicalRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicalRecordServiceImpl implements MedicalRecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Override
    @Transactional
    public MedicalRecordResponse createMedicalRecord(MedicalRecordRequest request) {
        Patient patient = patientRepository.findActiveById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Doctor doctor = doctorRepository.findActiveById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));

        MedicalRecord record = new MedicalRecord();
        mapRequestToEntity(request, record);
        record.setPatient(patient);
        record.setDoctor(doctor);

        MedicalRecord savedRecord = medicalRecordRepository.save(record);
        return mapEntityToResponse(savedRecord);
    }

    @Override
    @Transactional
    public MedicalRecordResponse updateMedicalRecord(Long id, MedicalRecordRequest request) {
        MedicalRecord record = medicalRecordRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MedicalRecord", "id", id));

        mapRequestToEntity(request, record);

        if (!record.getPatient().getId().equals(request.getPatientId())) {
            Patient patient = patientRepository.findActiveById(request.getPatientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));
            record.setPatient(patient);
        }

        if (!record.getDoctor().getId().equals(request.getDoctorId())) {
            Doctor doctor = doctorRepository.findActiveById(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));
            record.setDoctor(doctor);
        }

        MedicalRecord updatedRecord = medicalRecordRepository.save(record);
        return mapEntityToResponse(updatedRecord);
    }

    @Override
    public MedicalRecordResponse getMedicalRecordById(Long id) {
        MedicalRecord record = medicalRecordRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MedicalRecord", "id", id));
        return mapEntityToResponse(record);
    }

    @Override
    public List<MedicalRecordResponse> getMedicalRecordsByPatientId(Long patientId) {
        return medicalRecordRepository.findByPatientId(patientId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<MedicalRecordResponse> getMedicalRecordsByDoctorId(Long doctorId) {
        return medicalRecordRepository.findByDoctorId(doctorId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteMedicalRecord(Long id) {
        MedicalRecord record = medicalRecordRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MedicalRecord", "id", id));
        record.setDeleted(true);
        medicalRecordRepository.save(record);
    }

    private void mapRequestToEntity(MedicalRecordRequest request, MedicalRecord record) {
        record.setRecordDate(request.getRecordDate());
        record.setDiagnosis(request.getDiagnosis());
        record.setSymptoms(request.getSymptoms());
        record.setTreatment(request.getTreatment());
        record.setNotes(request.getNotes());
        record.setFollowUpDate(request.getFollowUpDate());
        record.setIsChronic(request.getIsChronic() != null ? request.getIsChronic() : false);
    }

    private MedicalRecordResponse mapEntityToResponse(MedicalRecord record) {
        MedicalRecordResponse response = new MedicalRecordResponse();
        response.setId(record.getId());
        response.setPatientId(record.getPatient().getId());
        response.setPatientName(record.getPatient().getFullName());
        response.setDoctorId(record.getDoctor().getId());
        response.setDoctorName(record.getDoctor().getFullName());
        response.setRecordDate(record.getRecordDate());
        response.setDiagnosis(record.getDiagnosis());
        response.setSymptoms(record.getSymptoms());
        response.setTreatment(record.getTreatment());
        response.setNotes(record.getNotes());
        response.setFollowUpDate(record.getFollowUpDate());
        response.setIsChronic(record.getIsChronic());
        response.setCreatedAt(record.getCreatedAt());
        response.setUpdatedAt(record.getUpdatedAt());
        return response;
    }
}
