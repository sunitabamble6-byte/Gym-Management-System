package com.sunita.controllers;

import java.io.IOException;
import java.security.Principal;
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
import org.springframework.web.multipart.MultipartFile;

import com.sunita.entities.Trainer;
import com.sunita.enums.Gender;
import com.sunita.enums.Status;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.TrainerService;

@RestController
@RequestMapping("/api/v1")
public class TrainerController {

    @Autowired
    TrainerService trainerService;
    
    @GetMapping("/admin/trainers")
    public ResponseEntity<CustomResponse> getAllTrainer()
    {
    	return trainerService.getAllTrainer();
    }
    
    @PostMapping("/admin/trainers")
    public ResponseEntity<CustomResponse> addTrainer(@RequestBody Trainer trainer)
    {
    	return trainerService.addTrainer(trainer);
    }
    
    @GetMapping("/admin/trainers/{id}")
	public ResponseEntity<CustomResponse> getTrainerById(@PathVariable long id)
	{
		return trainerService.getTrainerById(id);
	}
	
	@PutMapping("/admin/trainers/{id}")
	public ResponseEntity<CustomResponse> updateTrainer(@PathVariable long id,@RequestBody Trainer trainer)
	{
		return trainerService.updateTrainer(id, trainer);
	}
	
	@DeleteMapping("/admin/trainers/{id}")
	public ResponseEntity<CustomResponse> deleteTrainer(@PathVariable long id)
	{
		return trainerService.deleteTrainer(id);
		
	}
	
	// TRAINER SIDE

	@GetMapping("/trainer/profile")
	public ResponseEntity<CustomResponse> getTrainerProfile(Principal principal)
	{
	    return trainerService.getTrainerProfile(principal.getName());
	}

	@PutMapping("/trainer/profile")
	public ResponseEntity<CustomResponse> updateTrainerProfile(@RequestBody Trainer trainer, Principal principal)
	{
	    return trainerService.updateTrainerProfile(principal.getName(), trainer);
	}

	@GetMapping("/trainer/members")
	public ResponseEntity<CustomResponse> getMyMembers(Principal principal)
	{
	    return trainerService.getMyMembers(principal.getName());
	}
	
	 // ---------- TRAINER - SEARCH SORT FILTER ----------
    @GetMapping("/trainer/members/search")
    public ResponseEntity<CustomResponse> searchMyMembers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) Gender gender,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortDirection,
            Principal principal)
    {
        return trainerService.searchMyMembers(principal.getName(), search, status, gender, sortField, sortDirection);
    }
    
    @PutMapping("/trainer/profile/photo")
    public ResponseEntity<CustomResponse> uploadPhoto(Principal principal,
                                                      @RequestParam("file") MultipartFile file) throws IOException {
        return trainerService.uploadPhoto(principal, file);
    }
    


}
