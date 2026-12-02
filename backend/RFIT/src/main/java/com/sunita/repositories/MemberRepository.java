package com.sunita.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.sunita.entities.Member;

@Repository
public interface MemberRepository extends JpaRepository <Member, Long> {
	
	Optional<Member> findByUserId(long userId);
	
	List<Member> findByTrainerId(long trainerId);

	Optional<Member> findByUserUsername(String username);

	List<Member> findAll(Specification<Member> spec);
	
	boolean existsByTrainerId(long trainerId);
	
}	
