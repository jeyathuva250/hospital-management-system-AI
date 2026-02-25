package com.hospital.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AppointmentRequest {
    
    @NotNull(message = "Patient is required")
    private Long patientId;
    
    @NotNull(message = "Doctor is required")
    private Long doctorId;
    
    @NotNull(message = "Appointment date is required")
    private LocalDateTime appointmentDate;
    
    @NotBlank(message = "Time slot is required")
    private String timeSlot;
    
    private String symptoms;
    
    private String notes;
    
}
