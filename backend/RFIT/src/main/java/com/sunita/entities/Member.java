package com.sunita.entities;

import java.time.LocalDate;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sunita.enums.Gender;
import com.sunita.enums.Status;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
public class Member {
	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private long id;
	
	@Size(min = 2, max = 30, message = "Name must be between 2 and 30 characters")
	private String name;
	
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must contain 10 digits")
	private String phone;
	
    private Integer age;
    
    private String email;
    
    private String profileImage;
	
	@Enumerated(EnumType.STRING)
	private Gender gender;
	
	private String address;
	
	@Positive(message = "Weight must be positive")
	private Double weight;

	@Positive(message = "Height must be positive")
	private Double height;
	
    private LocalDate joiningDate;
	
	@Enumerated(EnumType.STRING)
	private Status status;
	
	@OneToOne
	@JoinColumn(name="user_id")
	@JsonIgnoreProperties({"member", "trainer"})
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private User user;

	@ManyToOne
	@JoinColumn(name="trainer_id")
	@JsonIgnoreProperties({"members", "workoutPlans", "user"})
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Trainer trainer;

	@OneToMany(mappedBy = "member")
	@JsonIgnore
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Membership> memberships;

	@OneToMany(mappedBy = "member")
	@JsonIgnore
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Payment> payments;

	@OneToMany(mappedBy = "member")
	@JsonIgnore
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<Attendance> attendances;

	@OneToMany(mappedBy = "member")
	@JsonIgnore
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private List<WorkoutPlan> workoutPlans;
	
	
	
	
	
	

}
