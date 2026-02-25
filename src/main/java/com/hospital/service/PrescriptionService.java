package com.hospital.service;

import com.hospital.dto.request.PrescriptionRequest;
import com.hospital.dto.response.PrescriptionResponse;

import java.util.List;

public interface PrescriptionService {

    PrescriptionResponse createPrescription(PrescriptionRequest request);

    PrescriptionResponse updatePrescription(Long id, PrescriptionRequest request);

    PrescriptionResponse getPrescriptionById(Long id);

    List<PrescriptionResponse> getPrescriptionsByPatientId(Long patientId);

    List<PrescriptionResponse> getPrescriptionsByDoctorId(Long doctorId);

    PrescriptionResponse getPrescriptionByAppointmentId(Long appointmentId);

    void deletePrescription(Long id);

}
