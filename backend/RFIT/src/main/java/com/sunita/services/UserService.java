package com.sunita.services;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.sunita.dtos.UserDTO;
import com.sunita.entities.Member;
import com.sunita.entities.Trainer;
import com.sunita.entities.User;
import com.sunita.jwt.JWTTokenGenerator;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.TrainerRepository;
import com.sunita.repositories.UserRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.JWTResponseWrapper;
import com.sunita.response_wrapper.Response;

@Service
public class UserService {

    @Autowired
    Response response;

    @Autowired
    UserRepository userRepository;

    @Autowired
    MemberRepository memberRepository;

    @Autowired
    TrainerRepository trainerRepository;

    @Autowired
    PasswordEncoder passwordEncoder;
    
    public ResponseEntity<CustomResponse>  register(User user)
    {
		if(userRepository.existsByUsername(user.getUsername()))
		{
			return response.send("Username already exists", null, HttpStatus.FOUND);
		}
		user.setPassword(passwordEncoder.encode(user.getPassword()));
		User savedUser=userRepository.save(user);
		
		String role=user.getRole().name();
		if(role.equals("MEMBER"))
		{
			Member member = new Member();
			member.setUser(savedUser); 
			Member savedMember=memberRepository.save(member);
			return response.send("Member Registered", savedMember, HttpStatus.OK);
			
		}
		else if(role.equals("TRAINER"))
		{
		    Trainer trainer = new Trainer();
            trainer.setUser(savedUser);
            Trainer savedTrainer = trainerRepository.save(trainer);
            return response.send("Trainer Registered", savedTrainer, HttpStatus.CREATED);
		}
		else if(role.equals("ADMIN"))
		{
			return response.send("Admin Registered", savedUser, HttpStatus.OK);
			
		}
		return response.send("Invaild Role", null, HttpStatus.BAD_REQUEST);
	}
    //LOGIN
  
  		@Autowired
  		JWTResponseWrapper jwtResponseWrapper;
  		
  		@Autowired
  		AuthenticationManager authenticationManager;
  		
  		@Autowired
  		JWTTokenGenerator jwtTokenGenerator;
  		
  		@Autowired
  		MyUserDetailsService myUserDetailsService;
  		
  		public ResponseEntity<CustomResponse> login(UserDTO userDTO)
  		{
  			try
  			{
  				authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(userDTO.getUsername(),userDTO.getPassword()));
  			}
  			catch(AuthenticationException e)
  			{
  				return response.send("Bad Credentials", null, HttpStatus.NOT_FOUND);
  			}
  			
  			User existingUser = userRepository.findByUsername(userDTO.getUsername()).get();
  			String role = existingUser.getRole().name();
  			UserDetails userDetails=myUserDetailsService.loadUserByUsername(userDTO.getUsername());
  			final String JWTtoken = jwtTokenGenerator.generateToken(userDetails, role); 
  			
  			long id;
  			if (role.equals("TRAINER")) {
  			    Optional<Trainer> trainerOptional =
  			            trainerRepository.findByUser_Id(existingUser.getId());

  			    if (trainerOptional.isPresent()) {
  			        Trainer existingTrainer = trainerOptional.get();
  			        id = existingTrainer.getId();
  			    } else {
  			        return response.send(
  			                "Trainer profile not found. Please register the trainer again.",
  			                null,
  			                HttpStatus.NOT_FOUND
  			        );
  			    }
  			}
  			    
  			
  			else if(role.equals("MEMBER"))
  		    {
  				Member existingMember=memberRepository.findByUserId(existingUser.getId()).get();
  				id = existingMember.getId();
  		    }
  			else if(role.equals("ADMIN"))
  			{
  				id=existingUser.getId();
  			} 
  			else
  			{
  				return response.send("Invalid Role", null, HttpStatus.BAD_REQUEST);
  			}
  			
  			jwtResponseWrapper.setId(id);
  			jwtResponseWrapper.setRole(role);
  			jwtResponseWrapper.setJwtToken(JWTtoken);
  			
  			return response.send("Login Success", jwtResponseWrapper, HttpStatus.OK);
  		}
  		
 }
    



    