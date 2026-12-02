package com.sunita.entities;

import java.time.LocalDate;
import java.time.LocalTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sunita.enums.AttendanceStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
public class Attendance {
	@Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private LocalDate attendanceDate;

    private LocalTime checkInTime;

    private LocalTime checkOutTime;

    @Enumerated(EnumType.STRING)
    private AttendanceStatus status;
    
    @ManyToOne
    @JoinColumn(name = "member_id")
    @JsonIgnoreProperties({"attendances", "memberships", "payments", "workoutPlans"})
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Member member;

	 
}

	
	

	

