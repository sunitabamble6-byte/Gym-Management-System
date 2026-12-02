package com.sunita.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sunita.entities.MembershipPlan;
import com.sunita.enums.Status;

public interface MembershipPlanRepository extends JpaRepository<MembershipPlan, Long>
{
    boolean existsByPlanNameIgnoreCase(String planName);

    List<MembershipPlan> findByPlanNameContainingIgnoreCase(String planName);

	List<MembershipPlan> findByStatus(Status active); // i dout
    

}