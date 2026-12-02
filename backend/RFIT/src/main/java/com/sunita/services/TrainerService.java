package com.sunita.services;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.Principal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.util.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.sunita.entities.Member;
import com.sunita.entities.Membership;
import com.sunita.entities.Trainer;
import com.sunita.entities.User;
import com.sunita.enums.Gender;
import com.sunita.enums.Status;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.repositories.TrainerRepository;
import com.sunita.repositories.UserRepository;
import com.sunita.repositories.WorkoutPlanRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.MemberSpecification;

import java.io.IOException;
import jakarta.transaction.Transactional;

@Service
public class TrainerService {

    @Autowired
    TrainerRepository trainerRepository;
    
    @Autowired
    Response response;
    
    @Autowired
    UserRepository userRepository;
    
    @Autowired
    MemberRepository memberRepository;
    
    @Autowired
    private MembershipRepository membershipRepository;
    

    @Autowired
    WorkoutPlanRepository workoutPlanRepository;
    
    //Admin Side
    public ResponseEntity<CustomResponse> getAllTrainer()
    {
    	List<Trainer> trainers=trainerRepository.findAll();
    	return response.send("All trainers records fetched successfully", trainers, HttpStatus.OK);
    }
    
    public ResponseEntity<CustomResponse> addTrainer(Trainer trainer)
	{
		Trainer savedTrainer=trainerRepository.save(trainer);
		return response.send("Trainer added successfully", savedTrainer, HttpStatus.OK);
	}
    
    public ResponseEntity<CustomResponse> getTrainerById(long id)
    {
    	Optional<Trainer> optionalTrainer = trainerRepository.findById(id);
	    if(optionalTrainer.isPresent())
	    {
	        Trainer trainer = optionalTrainer.get();
	        return response.send("Trainer found successfully",trainer,HttpStatus.OK);
	    }
	    else
	    {
	    	return response.send("Trainer not found with id: " + id,null,HttpStatus.NOT_FOUND);
	    }	
    }

    public ResponseEntity<CustomResponse>  updateTrainer(long id, Trainer trainer) 
    {
        
        Optional<Trainer> optionalTrainer = trainerRepository.findById(id);
        if(optionalTrainer.isPresent())
        {
        	Trainer existingTrainer = optionalTrainer.get(); 
            existingTrainer.setName(trainer.getName());
            existingTrainer.setPhone(trainer.getPhone());
            existingTrainer.setEmail(trainer.getEmail());
            existingTrainer.setAge(trainer.getAge());
            existingTrainer.setExperience(trainer.getExperience());
            existingTrainer.setSpecialization(trainer.getSpecialization());
            existingTrainer.setSalary(trainer.getSalary());
            existingTrainer.setStatus(trainer.getStatus());
            Trainer updatedTrainer = trainerRepository.save(existingTrainer);
            return response.send("Trainer updated successfully",updatedTrainer,HttpStatus.OK);
        }
        else 
        {
            return response.send("Trainer not found with id: " + id,null, HttpStatus.NOT_FOUND);
        }  
    }    
        
    @Transactional
    public ResponseEntity<CustomResponse> deleteTrainer(long id)
    {
        Optional<Trainer> optional = trainerRepository.findById(id);
        if (optional.isPresent())
        {
            if (memberRepository.existsByTrainerId(id))
            {
                return response.send("Cannot delete: this trainer still has members assigned", null, HttpStatus.BAD_REQUEST);
            }
            if (workoutPlanRepository.existsByTrainerId(id))
            {
                return response.send("Cannot delete: this trainer still has workout plans", null, HttpStatus.BAD_REQUEST);
            }

            Trainer trainer = optional.get();
            User user = trainer.getUser();

            if (user != null)
            {
                user.setTrainer(null);      // remove this line if your User has no trainer field
                trainer.setUser(null);
            }

            trainerRepository.delete(trainer);
            trainerRepository.flush();

            if (user != null)
            {
                userRepository.delete(user);    // also removes the trainer's login
            }

            return response.send("Trainer deleted successfully", null, HttpStatus.OK);
        }
        else
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }
    }
        
      //Trainer side
     // View own profile
        public ResponseEntity<CustomResponse> getTrainerProfile(String username)
        {
            Optional<Trainer> optionalTrainer = trainerRepository.findByUserUsername(username);
            if(optionalTrainer.isPresent())
            {
                return response.send("Trainer profile fetched successfully", optionalTrainer.get(), HttpStatus.OK);
            }
            else
            {
                return response.send("Trainer not found with username: " + username, null, HttpStatus.NOT_FOUND);
            }
        }

        // Update own profile
        public ResponseEntity<CustomResponse> updateTrainerProfile(String username, Trainer trainer)
        {
            Optional<Trainer> optionalTrainer = trainerRepository.findByUserUsername(username);
            if(optionalTrainer.isPresent())
            {
                Trainer existingTrainer = optionalTrainer.get();
                existingTrainer.setName(trainer.getName());
                existingTrainer.setPhone(trainer.getPhone());
                existingTrainer.setEmail(trainer.getEmail());
                existingTrainer.setAge(trainer.getAge());
                existingTrainer.setExperience(trainer.getExperience());
                existingTrainer.setSpecialization(trainer.getSpecialization());
                // salary and status are NOT updated here, only the admin can change them
                Trainer updatedTrainer = trainerRepository.save(existingTrainer);
                return response.send("Profile updated successfully", updatedTrainer, HttpStatus.OK);
            }
            else
            {
                return response.send("Trainer not found with username: " + username, null, HttpStatus.NOT_FOUND);
            }
        }

        // View members assigned to me
        public ResponseEntity<CustomResponse> getMyMembers(String username)
        {
            Optional<Trainer> optionalTrainer = trainerRepository.findByUserUsername(username);
            if(optionalTrainer.isPresent())
            {
                List<Member> members = memberRepository.findByTrainerId(optionalTrainer.get().getId());
                return response.send("Assigned members fetched successfully", members, HttpStatus.OK);
            }
            else
            {
                return response.send("Trainer not found with username: " + username, null, HttpStatus.NOT_FOUND);
            }
        }
     // ---------- Trainer : my members - search, filter, sort ----------
        
        public ResponseEntity<CustomResponse> searchMyMembers(String username, String search, Status status,
                                                              Gender gender, String sortField, String sortDirection)
        {
        	Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        	if (optTrainer.isEmpty())
        	{
        		return response.send("Trainer not found with username: " + username, null, HttpStatus.NOT_FOUND);
        		}

        	Specification<Member> spec = Specification
        			.where(MemberSpecification.hasTrainerId(optTrainer.get().getId()))
        			.and(MemberSpecification.containsNameOrPhoneAs(search))
        			.and(MemberSpecification.hasStatus(status))
        			.and(MemberSpecification.hasGender(gender))
        			.and(MemberSpecification.sortBy(sortField, sortDirection));
        	LocalDate today = LocalDate.now();
        	List<Map<String, Object>> list = new ArrayList<>();
        	for (Member member : memberRepository.findAll(spec))
        	{
        		// running membership = ACTIVE and not expired, latest end date first
        		Optional<Membership> running = membershipRepository.findByMemberId(member.getId()).stream()
        				.filter(m -> m.getStatus() == Status.ACTIVE
        				&& m.getEndDate() != null
        				&& !m.getEndDate().isBefore(today))
        				.max(Comparator.comparing(Membership::getEndDate));
        		
        		// only what the trainer screen needs (the entity would also carry the login user)
        		Map<String, Object> row = new LinkedHashMap<>();
        		row.put("id", member.getId());
                row.put("name", member.getName());
                row.put("phone", member.getPhone());
                row.put("email", member.getEmail());
                row.put("age", member.getAge());
                row.put("gender", member.getGender());
                row.put("weight", member.getWeight());
                row.put("height", member.getHeight());
                row.put("address", member.getAddress());
                row.put("joiningDate", member.getJoiningDate());
                row.put("status", member.getStatus());
                row.put("planName", running.isPresent() && running.get().getPlan() != null
                		? running.get().getPlan().getPlanName() : null);
                row.put("planEndDate", running.isPresent() ? running.get().getEndDate() : null);
                list.add(row);
                }
        	return response.send("Assigned members fetched successfully", list, HttpStatus.OK);
        	}
        
        public ResponseEntity<CustomResponse> uploadPhoto(Principal principal, MultipartFile file) {
            Optional<Trainer> optional = trainerRepository.findByUserUsername(principal.getName());
            if (optional.isEmpty()) {
                return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
            }
            if (file.isEmpty() || file.getContentType() == null
                    || !file.getContentType().startsWith("image/")) {
                return response.send("Please upload an image file", null, HttpStatus.BAD_REQUEST);
            }
            try {
                Trainer trainer = optional.get();
                String fileName = trainer.getId() + "_" + System.currentTimeMillis() + "_"
                        + StringUtils.cleanPath(file.getOriginalFilename());
                Path dir = Paths.get("uploads");
                Files.createDirectories(dir);
                Files.copy(file.getInputStream(), dir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);

                trainer.setProfileImage(fileName);
                trainerRepository.save(trainer);
                return response.send("Photo uploaded", fileName, HttpStatus.OK);
            } catch (IOException e) {
                return response.send("Upload failed", null, HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }

        
  }
