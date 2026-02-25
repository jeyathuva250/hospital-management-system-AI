package com.hospital.repository;

import com.hospital.model.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    
    @Query("SELECT p FROM Prescription p WHERE p.deleted = false")
    List<Prescription> findActivePrescriptions();
    
    @Query("SELECT p FROM Prescription p WHERE p.deleted = false AND p.id = :id")
    Optional<Prescription> findActiveById(@Param("id") Long id);
    
    @Query("SELECT p FROM Prescription p WHERE p.deleted = false AND p.patient.id = :patientId")
    List<Prescription> findByPatientId(@Param("patientId") Long patientId);
    
    @Query("SELECT p FROM Prescription p WHERE p.deleted = false AND p.doctor.id = :doctorId")
    List<Prescription> findByDoctorId(@Param("doctorId") Long doctorId);
    
    @Query("SELECT p FROM Prescription p WHERE p.deleted = false AND p.appointment.id = :appointmentId")
    Optional<Prescription> findByAppointmentId(@Param("appointmentId") Long appointmentId);
    
}
