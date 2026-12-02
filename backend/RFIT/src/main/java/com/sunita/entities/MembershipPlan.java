package com.sunita.entities;

import com.sunita.enums.Status;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Entity
@Data
public class MembershipPlan
{
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    @Column(nullable = false, unique = true)
    @NotBlank(message = "Plan name is required")
    private String planName;

    @Positive(message = "Duration must be greater than 0")
    private int durationMonths;

    @Positive(message = "Fees must be greater than 0")
    private Double fees;

    @Enumerated(EnumType.STRING)
    private Status status;
}
