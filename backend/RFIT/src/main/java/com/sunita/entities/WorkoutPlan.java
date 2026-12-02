package com.sunita.entities;
import java.time.DayOfWeek;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
public class WorkoutPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @NotBlank(message = "Plan name is required")
    @Column(nullable = false)
    private String planName;

    @NotBlank(message = "Exercise name is required")
    @Column(nullable = false)
    private String exerciseName;

    @Positive(message = "Sets must be greater than 0")
    private int sets;

    @Positive(message = "Reps must be greater than 0")
    private int reps;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DayOfWeek dayOfWeek;          

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @ManyToOne(optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    @JsonIgnoreProperties({"workoutPlans", "memberships", "payments", "attendances", "hibernateLazyInitializer", "handler"})
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Member member;

    @ManyToOne(optional = false)
    @JoinColumn(name = "trainer_id", nullable = false)
    @JsonIgnoreProperties({"members", "workoutPlans", "hibernateLazyInitializer", "handler"})
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Trainer trainer;
}