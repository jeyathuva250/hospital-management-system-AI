package com.hospital.util;

import com.hospital.model.Department;
import com.hospital.model.User;
import com.hospital.model.Patient;
import com.hospital.model.Doctor;
import com.hospital.model.enums.Gender;
import com.hospital.model.enums.Role;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.UserRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {
    
    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Override
    @Transactional
    public void run(String... args) throws Exception {
        initializeDepartments();
        initializeUsers();
        initializePatients();
        initializeDoctors();
        logger.info("Database initialization completed successfully!");
    }
    
    private void initializeDepartments() {
        if (departmentRepository.findActiveDepartments().isEmpty()) {
            Department cardiology = new Department();
            cardiology.setName("Cardiology");
            cardiology.setDescription("Heart and cardiovascular diseases");
            departmentRepository.save(cardiology);
            
            Department neurology = new Department();
            neurology.setName("Neurology");
            neurology.setDescription("Brain and nervous system disorders");
            departmentRepository.save(neurology);
            
            Department orthopedics = new Department();
            orthopedics.setName("Orthopedics");
            orthopedics.setDescription("Bone and joint disorders");
            departmentRepository.save(orthopedics);
            
            Department pediatrics = new Department();
            pediatrics.setName("Pediatrics");
            pediatrics.setDescription("Children's healthcare");
            departmentRepository.save(pediatrics);
            
            Department general = new Department();
            general.setName("General Medicine");
            general.setDescription("General healthcare and primary care");
            departmentRepository.save(general);
            logger.info("Initializing departments...");
        }
    }
    
    private void initializeUsers() {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@hospital.com");
            admin.setRole(Role.ROLE_ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
            
            User doctor = new User();
            doctor.setUsername("doctor");
            doctor.setPassword(passwordEncoder.encode("doctor123"));
            doctor.setEmail("doctor@hospital.com");
            doctor.setRole(Role.ROLE_DOCTOR);
            doctor.setEnabled(true);
            userRepository.save(doctor);
            
            User receptionist = new User();
            receptionist.setUsername("receptionist");
            receptionist.setPassword(passwordEncoder.encode("receptionist123"));
            receptionist.setEmail("receptionist@hospital.com");
            receptionist.setRole(Role.ROLE_RECEPTIONIST);
            receptionist.setEnabled(true);
            userRepository.save(receptionist);
            
            User patient = new User();
            patient.setUsername("patient");
            patient.setPassword(passwordEncoder.encode("patient123"));
            patient.setEmail("patient@hospital.com");
            patient.setRole(Role.ROLE_PATIENT);
            patient.setEnabled(true);
            userRepository.save(patient);
            
            logger.info("Initialized default users");
        }
    }
    
    private void initializePatients() {
        if (patientRepository.findActivePatients().isEmpty()) {
            Patient patient1 = new Patient();
            patient1.setFullName("John Doe");
            patient1.setAge(35);
            patient1.setGender(Gender.MALE);
            patient1.setPhone("1234567890");
            patient1.setAddress("123 Main St, City");
            patient1.setBloodGroup("O+");
            patient1.setEmergencyContact("9876543210");
            patient1.setMedicalHistory("No chronic conditions");
            patientRepository.save(patient1);
            
            Patient patient2 = new Patient();
            patient2.setFullName("Jane Smith");
            patient2.setAge(28);
            patient2.setGender(Gender.FEMALE);
            patient2.setPhone("0987654321");
            patient2.setAddress("456 Oak Ave, Town");
            patient2.setBloodGroup("A+");
            patient2.setEmergencyContact("1234567890");
            patient2.setMedicalHistory("Allergic to penicillin");
            patientRepository.save(patient2);
            
            logger.info("Initialized sample patients");
        }
    }
    
    private void initializeDoctors() {
        if (doctorRepository.findActiveDoctors().isEmpty()) {
            Department cardiology = departmentRepository.findByName("Cardiology").orElse(null);
            Department neurology = departmentRepository.findByName("Neurology").orElse(null);
            
            if (cardiology != null) {
                Doctor cardiologist = new Doctor();
                cardiologist.setFullName("Dr. Robert Johnson");
                cardiologist.setSpecialization("Cardiology");
                cardiologist.setQualification("MD, FACC");
                cardiologist.setExperience("15 years");
                cardiologist.setPhone("5551234567");
                cardiologist.setEmail("rjohnson@hospital.com");
                cardiologist.setConsultationFee(new BigDecimal("200.00"));
                cardiologist.setAvailableFrom("09:00");
                cardiologist.setAvailableTo("17:00");
                cardiologist.setMaxPatientsPerDay(20);
                cardiologist.setDepartment(cardiology);
                doctorRepository.save(cardiologist);
            }
            
            if (neurology != null) {
                Doctor neurologist = new Doctor();
                neurologist.setFullName("Dr. Sarah Williams");
                neurologist.setSpecialization("Neurology");
                neurologist.setQualification("MD, FAAN");
                neurologist.setExperience("12 years");
                neurologist.setPhone("5559876543");
                neurologist.setEmail("swilliams@hospital.com");
                neurologist.setConsultationFee(new BigDecimal("250.00"));
                neurologist.setAvailableFrom("08:00");
                neurologist.setAvailableTo("16:00");
                neurologist.setMaxPatientsPerDay(15);
                neurologist.setDepartment(neurology);
                doctorRepository.save(neurologist);
            }
            
            logger.info("Initialized sample doctors");
        }
    }
}
