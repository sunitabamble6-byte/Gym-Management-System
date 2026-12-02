package com.sunita.entities;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sunita.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
public class User {
	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private long id;
	
	@Column(nullable = false, unique = true)
	@Size(min=2, max = 10, message = "only 2 to 10 characters allowed for username")
	private String username;
	
	@Column(nullable = false)
	@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	private String password;
	
	@Enumerated(EnumType.STRING)
	private Role role;
	
	@OneToOne(mappedBy = "user")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Member member;
	
	@OneToOne(mappedBy = "user")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Trainer trainer;

}
