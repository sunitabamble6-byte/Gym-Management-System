package com.sunita.repositories;

import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sunita.entities.WorkoutPlan;

@Repository
public interface WorkoutPlanRepository extends JpaRepository<WorkoutPlan, Long> {

	List<WorkoutPlan> findByMemberId(long id);
	
	boolean existsByTrainerId(long trainerId);
	
	boolean existsByMemberId(long memberId);

	List<WorkoutPlan> findByTrainerId(long trainerId);
	
    List<WorkoutPlan> findByMemberIdAndTrainerId(long memberId, long trainerId);

	List<WorkoutPlan> findAll(Specification<WorkoutPlan> spec);
}
