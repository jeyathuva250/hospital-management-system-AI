package com.hospital.service.impl;

import com.hospital.dto.request.PatientRequest;
import com.hospital.dto.response.PatientResponse;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Patient;
import com.hospital.model.User;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.UserRepository;
import com.hospital.service.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientServiceImpl implements PatientService {
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Override
    @Transactional
    public PatientResponse createPatient(PatientRequest patientRequest) {
        Patient patient = new Patient();
        mapRequestToEntity(patientRequest, patient);
        
        if (patientRequest.getUserId() != null) {
            User user = userRepository.findById(patientRequest.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", patientRequest.getUserId()));
            patient.setUser(user);
        }
        
        Patient savedPatient = patientRepository.save(patient);
        return mapEntityToResponse(savedPatient);
    }
    
    @Override
    @Transactional
    public PatientResponse updatePatient(Long id, PatientRequest patientRequest) {
        Patient patient = patientRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", id));
        
        mapRequestToEntity(patientRequest, patient);
        
        if (patientRequest.getUserId() != null) {
            User user = userRepository.findById(patientRequest.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", patientRequest.getUserId()));
            patient.setUser(user);
        }
        
        Patient updatedPatient = patientRepository.save(patient);
        return mapEntityToResponse(updatedPatient);
    }
    
    @Override
    public PatientResponse getPatientById(Long id) {
        Patient patient = patientRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", id));
        return mapEntityToResponse(patient);
    }
    
    @Override
    public List<PatientResponse> getAllPatients() {
        List<Patient> patients = patientRepository.findActivePatients();
        return patients.stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public Page<PatientResponse> searchPatients(String searchTerm, Pageable pageable) {
        Pageable searchPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize());
        Page<Patient> patients = patientRepository.searchPatients(searchTerm, searchPageable);
        return patients.map(this::mapEntityToResponse);
    }
    
    @Override
    @Transactional
    public void deletePatient(Long id) {
        Patient patient = patientRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", id));
        patient.setDeleted(true);
        patientRepository.save(patient);
    }
    
    @Override
    public PatientResponse getPatientByUserId(Long userId) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "userId", userId));
        return mapEntityToResponse(patient);
    }
    
    private void mapRequestToEntity(PatientRequest request, Patient patient) {
        patient.setFullName(request.getFullName());
        patient.setAge(request.getAge());
        patient.setGender(request.getGender());
        patient.setPhone(request.getPhone());
        patient.setAddress(request.getAddress());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setDateOfBirth(request.getDateOfBirth());
        patient.setEmergencyContact(request.getEmergencyContact());
        patient.setMedicalHistory(request.getMedicalHistory());
    }
    
    private PatientResponse mapEntityToResponse(Patient patient) {
        PatientResponse response = new PatientResponse();
        response.setId(patient.getId());
        response.setFullName(patient.getFullName());
        response.setAge(patient.getAge());
        response.setGender(patient.getGender());
        response.setPhone(patient.getPhone());
        response.setAddress(patient.getAddress());
        response.setBloodGroup(patient.getBloodGroup());
        response.setDateOfBirth(patient.getDateOfBirth());
        response.setEmergencyContact(patient.getEmergencyContact());
        response.setMedicalHistory(patient.getMedicalHistory());
        response.setCreatedAt(patient.getCreatedAt());
        response.setUpdatedAt(patient.getUpdatedAt());
        
        if (patient.getUser() != null) {
            response.setUserId(patient.getUser().getId());
            response.setUsername(patient.getUser().getUsername());
        }
        
        return response;
    }
}
