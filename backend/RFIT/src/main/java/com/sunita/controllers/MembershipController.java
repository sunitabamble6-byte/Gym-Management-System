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

import com.sunita.entities.Membership;
import com.sunita.enums.Status;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.MembershipService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class MembershipController {

    @Autowired
    MembershipService membershipService;

   
    // ---------- ADMIN ---------
    @GetMapping("/admin/membership/{id}")
    public ResponseEntity<CustomResponse> getMembershipById(@PathVariable long id) {
        return membershipService.getMembershipById(id);
    }

    @PostMapping("/admin/membership")
    public ResponseEntity<CustomResponse> addMembership(@Valid @RequestBody Membership membership) {
        return membershipService.addMembership(membership);
    }

    @PutMapping("/admin/membership/{id}")
    public ResponseEntity<CustomResponse> updateMembership(@PathVariable long id,
                                                           @Valid @RequestBody Membership membership) {
        return membershipService.updateMembership(id, membership);
    }

    @DeleteMapping("/admin/membership/{id}")
    public ResponseEntity<CustomResponse> deleteMembership(@PathVariable long id) {
        return membershipService.deleteMembership(id);
    }

    // ---------- MEMBER ----------
    @GetMapping("/member/my-membership")
    public ResponseEntity<CustomResponse> getMyMemberships(Principal principal) {
        return membershipService.getMyMemberships(principal.getName());
    }
    
    // ---------- ADMIN - SEARCH SORT FILTER----------
    @GetMapping("/admin/membership")
    public ResponseEntity<CustomResponse> searchMemberships(
            @RequestParam(required = false) String planName,
            @RequestParam(required = false) String memberName,
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) String feesSort,
            @RequestParam(required = false) String endDateSort)
    {
        return membershipService.searchMemberships(planName, memberName, status, feesSort, endDateSort);
    }
}