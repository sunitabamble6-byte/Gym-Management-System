package com.sunita.controllers;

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

import com.sunita.entities.MembershipPlan;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.MembershipPlanService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class MembershipPlanController
{
    @Autowired
    MembershipPlanService planService;

    @GetMapping("/admin/plans")
    public ResponseEntity<CustomResponse> getAllPlans(@RequestParam(required = false) String planName)
    {
        return planService.getAllPlans(planName);
    }

    @GetMapping("/admin/plans/{id}")
    public ResponseEntity<CustomResponse> getPlanById(@PathVariable long id)
    {
        return planService.getPlanById(id);
    }

    @PostMapping("/admin/plans")
    public ResponseEntity<CustomResponse> addPlan(@Valid @RequestBody MembershipPlan plan)
    {
        return planService.addPlan(plan);
    }

    @PutMapping("/admin/plans/{id}")
    public ResponseEntity<CustomResponse> updatePlan(@PathVariable long id,
                                                     @Valid @RequestBody MembershipPlan plan)
    {
        return planService.updatePlan(id, plan);
    }

    @DeleteMapping("/admin/plans/{id}")
    public ResponseEntity<CustomResponse> deletePlan(@PathVariable long id)
    {
        return planService.deletePlan(id);
    }
    
   @GetMapping("/get/plans")
   public ResponseEntity<CustomResponse> getActivePlans()
   {
       return planService.getActivePlans();
   }
}