package com.sunita.configuration;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.sunita.jwt.JWTTokenGenerator;
import com.sunita.jwt.JWTTokenValidator;
import com.sunita.services.MyUserDetailsService;

@Configuration
@EnableWebSecurity
public class SecurityConfiguration {
	@Autowired
	private MyUserDetailsService userDetailsService;
	
	@Autowired
	private JWTTokenGenerator jwtTokenGenerator;
	
	@Autowired
	private JWTTokenValidator jwtTokenValidator;
	
	@Bean
	PasswordEncoder myPasswordEncoder()
	{
		return new BCryptPasswordEncoder();
	}
	
	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception
	{
		return configuration.getAuthenticationManager();
	}
	
	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception
	{
		httpSecurity
			.cors(cors-> cors.configurationSource(corsConfigurationSource()))
			.csrf(csrf -> csrf.disable()) // disable CSRF
			.authorizeHttpRequests(request -> request
			.requestMatchers("/api/v1/register").permitAll()
			.requestMatchers("/api/v1/login").permitAll()
			.requestMatchers("/api/v1/get/**").permitAll()
			.requestMatchers("/api/v1/images/**").permitAll()
			.requestMatchers("/api/v1/get/plans").permitAll()
			.requestMatchers("/error").permitAll()  
			.requestMatchers("/uploads/**").permitAll()
			.requestMatchers("/api/v1/admin/**").hasAuthority("ADMIN")
			.requestMatchers("/api/v1/trainer/**").hasAuthority("TRAINER")
			.requestMatchers("/api/v1/member/**").hasAuthority("MEMBER")
			.anyRequest().authenticated())
			.sessionManagement(session -> session
			 .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
			 );
			httpSecurity.addFilterBefore(jwtTokenValidator,UsernamePasswordAuthenticationFilter.class);
			return httpSecurity.build();
	}
	

	@Bean
	public CorsConfigurationSource corsConfigurationSource()  
	{
		 CorsConfiguration config = new CorsConfiguration(); 
		 config.setAllowedOrigins(List.of("http://localhost:5173")); 
		 config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH","OPTIONS"));
		 config.setAllowedHeaders(List.of("*")); 
		 config.setExposedHeaders(List.of("*"));
		 config.setAllowCredentials(true);
		 UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource(); 
		 source.registerCorsConfiguration("/**", config);
		 return source;
	}
}
