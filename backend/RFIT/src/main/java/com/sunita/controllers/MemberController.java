package com.sunita.controllers;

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
import com.sunita.entities.Member;
import com.sunita.enums.Status;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.MemberService;

@RestController
@RequestMapping("api/v1")
public class MemberController {
	@Autowired
	MemberService memberService;
	
	//Admin Side
	@GetMapping("/admin/members")
	public ResponseEntity<CustomResponse> getAllMember(
	        @RequestParam(required = false) String searchBy,
	        @RequestParam(required = false) String search,
	        @RequestParam(required = false) Status status,
	        @RequestParam(required = false) String sortBy,
	        @RequestParam(required = false) String sortDirection)
	{
	    return memberService.searchMembers(searchBy, search, status, sortBy, sortDirection);
	}
	
	//add member
	@PostMapping("/admin/members")
	public ResponseEntity<CustomResponse> addMember(@RequestBody Member member)
	{
		return memberService.addMember(member);
	}
	
	 // Get member by id
	@GetMapping("/admin/members/{id}")
	public ResponseEntity<CustomResponse> getMember(@PathVariable long id)
	{
		return memberService.getMember(id);
	}
	
	// Update member
	@PutMapping("/admin/members/{id}")
	public ResponseEntity<CustomResponse> updateMember(@PathVariable long id,@RequestBody Member member)
	{
		return memberService.updateMember(id, member);
	}
	
	// Delete member
	@DeleteMapping("/admin/members/{id}")
	public ResponseEntity<CustomResponse> deleteMember(@PathVariable long id)
	{
		return memberService.deleteMember(id);
	}
	
	// MEMBER SIDE

    // View own profile
    @GetMapping("/member/profile")
    public ResponseEntity<CustomResponse> getMemberProfile( Principal principal) 
    {
        return memberService.getMemberProfile(principal.getName());
    }


    // Update own profile
    @PutMapping("/member/profile")
    public ResponseEntity<CustomResponse> updateMemberProfile( @RequestBody Member member,Principal principal) 
    {
    		return memberService.updateMemberProfile(principal.getName(), member);
    }


    // View own workout plans
    @GetMapping("/member/workout-plans")
    public ResponseEntity<CustomResponse> getMyWorkoutPlans( Principal principal) 
    {
        return memberService.getMyWorkoutPlans(principal.getName());
    }
    
    // View own membership
    @GetMapping("/member/membership")
    public ResponseEntity<CustomResponse> getMyMembership( Principal principal) 
    {
        return memberService.getMyMembership( principal.getName());
    }


    // View own payment history
    @GetMapping("/member/payments")
    public ResponseEntity<CustomResponse> getMyPayments(Principal principal) 
    {
        return memberService.getMyPayments( principal.getName());
    }
    
    @PutMapping("/member/profile/photo")
    public ResponseEntity<CustomResponse> uploadPhoto(Principal principal,
                                                      @RequestParam("file") MultipartFile file) {
        return memberService.uploadPhoto(principal, file);
    }
}
	
	
	
	

