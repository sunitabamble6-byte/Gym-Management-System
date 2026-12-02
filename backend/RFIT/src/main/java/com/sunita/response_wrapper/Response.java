package com.sunita.response_wrapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

@Component
public class Response 
{
	@Autowired
	CustomResponse customResponse;
	
	public ResponseEntity<CustomResponse> send(String message, Object data, HttpStatus httpstatus)
	{
		customResponse.setMessage(message);
		customResponse.setData(data);
		return new ResponseEntity<CustomResponse>(customResponse, httpstatus);
	}
	
	
	
	

}
