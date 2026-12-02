package com.sunita.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunita.entities.Trainer;

@Repository
public interface TrainerRepository extends JpaRepository <Trainer, Long> {
	Optional<Trainer> findByUser_Id(long userID);
	
	Optional<Trainer> findByUserUsername(String username);


}
