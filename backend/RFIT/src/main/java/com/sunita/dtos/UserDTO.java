package com.sunita.dtos;

import jakarta.persistence.Column;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserDTO {
	@Column(nullable = false)
	@Size(min=2, max = 10, message = "only 2 to 10 characters allowed for username")
	private String username;
	
	@Column(nullable = false)
	private String password;
}
