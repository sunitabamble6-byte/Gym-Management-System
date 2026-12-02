package com.sunita.repositories;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sunita.entities.Membership;
import com.sunita.enums.Status;

@Repository
public interface MembershipRepository extends JpaRepository <Membership, Long> {
	List<Membership> findByMemberId(long memberId);

	List<Membership> findAll(Specification<Membership> spec);
	
    boolean existsByPlanId(long planId);

	boolean existsByMemberIdAndStatusAndEndDateGreaterThanEqual(long id, Status active, LocalDate startDate);
	
	boolean existsByMemberId(long memberId);

	
}
