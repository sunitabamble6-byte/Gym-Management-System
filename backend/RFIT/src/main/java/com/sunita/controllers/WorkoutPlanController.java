package com.sunita.controllers;

import java.security.Principal;
import java.time.DayOfWeek;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.sunita.entities.WorkoutPlan;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.WorkoutPlanService;

@RestController
@RequestMapping("api/v1")
public class WorkoutPlanController {
	@Autowired
	WorkoutPlanService workoutPlanService;
	
	@GetMapping("/trainer/workout-plans")
	public ResponseEntity<CustomResponse> getAllWorkoutPlans(Principal principal,
	        @RequestParam(required = false) String search,
	        @RequestParam(required = false) Long memberId,
	        @RequestParam(required = false) DayOfWeek day,
	        @RequestParam(required = false) String sortBy,
	        @RequestParam(required = false) String sortDirection)
	{
	    return workoutPlanService.getTrainerWorkoutPlans(principal.getName(), search, memberId, day, sortBy, sortDirection);
	}
	
	@PostMapping("/trainer/workout-plans")
	public ResponseEntity<CustomResponse> trainerAddWorkoutPlan(@RequestBody WorkoutPlan workoutPlan, Principal principal)
	{
	    return workoutPlanService.trainerAddWorkoutPlan(principal.getName(), workoutPlan);
	}
    
    @GetMapping("/trainer/workout-plans/{id}")
	public ResponseEntity<CustomResponse> getWorkoutPlans(@PathVariable long id)
	{
		return workoutPlanService.getWorkoutPlanById(id);
	}
	
	@PutMapping("/trainer/workout-plans/{id}")
	public ResponseEntity<CustomResponse> updateWorkoutPlan(@PathVariable long id, @RequestBody WorkoutPlan workoutPlan, Principal principal)
	{
		return workoutPlanService.trainerUpdateWorkoutPlan(principal.getName(), id, workoutPlan);
	}

	@DeleteMapping("/trainer/workout-plans/{id}")
	public ResponseEntity<CustomResponse> deleteWorkoutPlan(@PathVariable long id, Principal principal)
	{
		return workoutPlanService.trainerDeleteWorkoutPlan(principal.getName(), id);
	}
	


	
	

}
