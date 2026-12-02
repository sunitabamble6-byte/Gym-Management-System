package com.sunita.entities;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sunita.enums.Status;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
public class Trainer {
	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private long id;
	
	
	@Size(min=2, max = 30, message = "Name must be between 2 and 30 characters")
	private String name;
	
	private String profileImage;
	
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must contain 10 digits")
	private String phone;
    
	private String email;
	
	private Integer age;
	
	@PositiveOrZero(message = "Experience cannot be negative")
	private Integer experience;

	private String specialization;
	
	@Positive(message = "Salary must be positive")
	private Double salary;
	
	@Enumerated(EnumType.STRING)
	private Status status;
	
	@OneToMany(mappedBy = "trainer")
	@JsonIgnoreProperties("trainer")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Member> members;

	@OneToMany(mappedBy = "trainer")
	@JsonIgnore
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<WorkoutPlan> workoutPlans;
	
	@OneToOne
	@JoinColumn(name="user_id")
	@JsonIgnoreProperties("trainer")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private User user;
	
	
}
