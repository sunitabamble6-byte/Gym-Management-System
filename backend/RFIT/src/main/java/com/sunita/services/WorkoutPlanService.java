package com.sunita.services;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.sunita.entities.Member;
import com.sunita.entities.Trainer;
import com.sunita.entities.WorkoutPlan;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.TrainerRepository;
import com.sunita.repositories.WorkoutPlanRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.WorkoutPlanSpecification;

@Service
public class WorkoutPlanService {
	@Autowired
	WorkoutPlanRepository workoutPlanRepository;
	
	@Autowired
	Response response;
	
	@Autowired
	MemberRepository memberRepository;
	
	@Autowired
	TrainerRepository trainerRepository;
	
	// Trainer sees only his own plans, with search / filter / sort
	public ResponseEntity<CustomResponse> getTrainerWorkoutPlans(String username, String search, Long memberId,
	        DayOfWeek day, String sortBy, String sortDirection)
	{
	    Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
	    if (optTrainer.isEmpty())
	    {
	        return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
	    }

	    Specification<WorkoutPlan> spec = Specification
	            .where(WorkoutPlanSpecification.hasTrainerId(optTrainer.get().getId()))
	            .and(WorkoutPlanSpecification.containsMemberOrPlanNameAs(search))
	            .and(WorkoutPlanSpecification.filterByMember(memberId))
	            .and(WorkoutPlanSpecification.hasDay(day));

	    if ("startDate".equals(sortBy))
	    {
	        spec = spec.and(WorkoutPlanSpecification.sortByStartDate(sortDirection));
	    }
	    else
	    {
	        spec = spec.and(WorkoutPlanSpecification.sortById(sortDirection));
	    }

	    List<WorkoutPlan> workoutPlans = workoutPlanRepository.findAll(spec);
	    return response.send("Following WorkoutPlan Found!", workoutPlans, HttpStatus.OK);
	}	
	// Trainer adds a workout plan for his own member
	public ResponseEntity<CustomResponse> trainerAddWorkoutPlan(String username, WorkoutPlan workoutPlan)
	{
	    Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
	    if (optTrainer.isEmpty())
	    {
	        return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
	    }
	    Trainer trainer = optTrainer.get();

	    if (workoutPlan.getMember() == null)
	    {
	        return response.send("Member is required", null, HttpStatus.BAD_REQUEST);
	    }

	    Optional<Member> optMember = memberRepository.findById(workoutPlan.getMember().getId());
	    if (optMember.isEmpty())
	    {
	        return response.send("Member not found", null, HttpStatus.NOT_FOUND);
	    }
	    Member member = optMember.get();

	    // trainer can add plan only for his own members
	    if (member.getTrainer() == null || member.getTrainer().getId() != trainer.getId())
	    {
	        return response.send("This member is not assigned to you", null, HttpStatus.FORBIDDEN);
	    }

	    if (workoutPlan.getStartDate() == null || workoutPlan.getEndDate() == null)
	    {
	        return response.send("Start date and end date are required", null, HttpStatus.BAD_REQUEST);
	    }
	    if (workoutPlan.getEndDate().isBefore(workoutPlan.getStartDate()))
	    {
	        return response.send("End date cannot be before start date", null, HttpStatus.BAD_REQUEST);
	    }

	    // trainer comes from the login, never from the form
	    workoutPlan.setId(0);
	    workoutPlan.setMember(member);
	    workoutPlan.setTrainer(trainer);

	    WorkoutPlan savedWorkoutPlan = workoutPlanRepository.save(workoutPlan);
	    return response.send("Workout plan added successfully", savedWorkoutPlan, HttpStatus.OK);
	}
	
    public ResponseEntity<CustomResponse> getWorkoutPlanById(long id)
    {
        Optional<WorkoutPlan> optionalWorkoutPlan = workoutPlanRepository.findById(id);
        if(optionalWorkoutPlan.isPresent())
        {
            WorkoutPlan workoutPlan = optionalWorkoutPlan.get();
            return response.send("Workout plan found successfully",workoutPlan,HttpStatus.OK);
        }
        else
        {
            return response.send("Workout plan not found with id: " + id,null,HttpStatus.NOT_FOUND);
        }
    }

	// Trainer updates a workout plan of his own member
	public ResponseEntity<CustomResponse> trainerUpdateWorkoutPlan(String username, long id, WorkoutPlan workoutPlan)
	{
	    Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
	    if (optTrainer.isEmpty())
	    {
	        return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
	    }

	    Optional<WorkoutPlan> optionalWorkoutPlan = workoutPlanRepository.findById(id);
	    if (optionalWorkoutPlan.isEmpty())
	    {
	        return response.send("Workout plan not found with id: " + id, null, HttpStatus.NOT_FOUND);
	    }
	    WorkoutPlan existing = optionalWorkoutPlan.get();

	    if (existing.getTrainer() == null || existing.getTrainer().getId() != optTrainer.get().getId())
	    {
	        return response.send("This workout plan is not yours", null, HttpStatus.FORBIDDEN);
	    }

	    if (workoutPlan.getPlanName() != null)
	    {
	        existing.setPlanName(workoutPlan.getPlanName());
	    }
	    if (workoutPlan.getDayOfWeek() != null)
	    {
	        existing.setDayOfWeek(workoutPlan.getDayOfWeek());
	    }
	    if (workoutPlan.getStartDate() != null)
	    {
	        existing.setStartDate(workoutPlan.getStartDate());
	    }
	    if (workoutPlan.getEndDate() != null)
	    {
	        existing.setEndDate(workoutPlan.getEndDate());
	    }
	    if (existing.getEndDate().isBefore(existing.getStartDate()))
	    {
	        return response.send("End date cannot be before start date", null, HttpStatus.BAD_REQUEST);
	    }

	    existing.setExerciseName(workoutPlan.getExerciseName());
	    existing.setSets(workoutPlan.getSets());
	    existing.setReps(workoutPlan.getReps());
	    existing.setNotes(workoutPlan.getNotes());

	    WorkoutPlan saved = workoutPlanRepository.save(existing);
	    return response.send("Workout plan updated successfully", saved, HttpStatus.OK);
	}

	// Trainer deletes a workout plan of his own member
	public ResponseEntity<CustomResponse> trainerDeleteWorkoutPlan(String username, long id)
	{
	    Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
	    if (optTrainer.isEmpty())
	    {
	        return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
	    }

	    Optional<WorkoutPlan> optionalWorkoutPlan = workoutPlanRepository.findById(id);
	    if (optionalWorkoutPlan.isEmpty())
	    {
	        return response.send("Workout plan not found with id: " + id, null, HttpStatus.NOT_FOUND);
	    }
	    WorkoutPlan workoutPlan = optionalWorkoutPlan.get();

	    if (workoutPlan.getTrainer() == null || workoutPlan.getTrainer().getId() != optTrainer.get().getId())
	    {
	        return response.send("This workout plan is not yours", null, HttpStatus.FORBIDDEN);
	    }

	    workoutPlanRepository.delete(workoutPlan);
	    return response.send("Workout plan deleted successfully", workoutPlan, HttpStatus.OK);
	}
	

}


