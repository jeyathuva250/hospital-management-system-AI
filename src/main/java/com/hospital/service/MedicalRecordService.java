package com.hospital.service;

import com.hospital.dto.request.MedicalRecordRequest;
import com.hospital.dto.response.MedicalRecordResponse;

import java.util.List;

public interface MedicalRecordService {

    MedicalRecordResponse createMedicalRecord(MedicalRecordRequest request);

    MedicalRecordResponse updateMedicalRecord(Long id, MedicalRecordRequest request);

    MedicalRecordResponse getMedicalRecordById(Long id);

    List<MedicalRecordResponse> getMedicalRecordsByPatientId(Long patientId);

    List<MedicalRecordResponse> getMedicalRecordsByDoctorId(Long doctorId);

    void deleteMedicalRecord(Long id);

}
