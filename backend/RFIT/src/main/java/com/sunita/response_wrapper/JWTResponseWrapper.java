package com.sunita.response_wrapper;

import org.springframework.stereotype.Component;

import lombok.Data;

@Component
@Data
public class JWTResponseWrapper {
	private long id;
	private String jwtToken;
	private String role;


}
