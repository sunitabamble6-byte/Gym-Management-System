package com.sunita.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.sunita.entities.MembershipPlan;
import com.sunita.enums.Status;
import com.sunita.repositories.MembershipPlanRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;

@Service
public class MembershipPlanService
{
    @Autowired
    MembershipPlanRepository planRepository;

    @Autowired
    MembershipRepository membershipRepository;
    
    @Autowired
    MembershipPlanRepository membershipPlanRepository;

    @Autowired
    Response response;

    // GET all (optional search by plan name)
    public ResponseEntity<CustomResponse> getAllPlans(String planName)
    {
        List<MembershipPlan> list;
        if (planName != null && !planName.isBlank())
        {
            list = planRepository.findByPlanNameContainingIgnoreCase(planName);
        }
        else
        {
            list = planRepository.findAll();
        }
        return response.send("Plans fetched successfully", list, HttpStatus.OK);
    }

    // GET by id
    public ResponseEntity<CustomResponse> getPlanById(long id)
    {
        Optional<MembershipPlan> opt = planRepository.findById(id);
        if (opt.isEmpty())
        {
            return response.send("Plan not found", null, HttpStatus.NOT_FOUND);
        }
        return response.send("Plan fetched successfully", opt.get(), HttpStatus.OK);
    }

    // POST
    public ResponseEntity<CustomResponse> addPlan(MembershipPlan plan)
    {
        if (planRepository.existsByPlanNameIgnoreCase(plan.getPlanName()))
        {
            return response.send("Plan name already exists", null, HttpStatus.CONFLICT);
        }
        if (plan.getStatus() == null)
        {
            plan.setStatus(Status.ACTIVE);
        }
        MembershipPlan saved = planRepository.save(plan);
        return response.send("Plan added successfully", saved, HttpStatus.CREATED);
    }

    // PUT
    public ResponseEntity<CustomResponse> updatePlan(long id, MembershipPlan updated)
    {
        Optional<MembershipPlan> opt = planRepository.findById(id);
        if (opt.isEmpty())
        {
            return response.send("Plan not found", null, HttpStatus.NOT_FOUND);
        }
        MembershipPlan plan = opt.get();

        // name must stay unique when it is changed
        if (!plan.getPlanName().equalsIgnoreCase(updated.getPlanName())
                && planRepository.existsByPlanNameIgnoreCase(updated.getPlanName()))
        {
            return response.send("Plan name already exists", null, HttpStatus.CONFLICT);
        }

        plan.setPlanName(updated.getPlanName());
        plan.setDurationMonths(updated.getDurationMonths());
        plan.setFees(updated.getFees());
        if (updated.getStatus() != null)
        {
            plan.setStatus(updated.getStatus());
        }
        return response.send("Plan updated successfully", planRepository.save(plan), HttpStatus.OK);
    }

    // DELETE
    public ResponseEntity<CustomResponse> deletePlan(long id)
    {
        if (!planRepository.existsById(id))
        {
            return response.send("Plan not found", null, HttpStatus.NOT_FOUND);
        }
        if (membershipRepository.existsByPlanId(id))
        {
            return response.send("Plan is used by memberships. Mark it INACTIVE instead", null, HttpStatus.CONFLICT);
        }
        planRepository.deleteById(id);
        return response.send("Plan deleted successfully", null, HttpStatus.OK);
    }

      public ResponseEntity<CustomResponse> getActivePlans() 
    {
        List<MembershipPlan> plans = planRepository.findByStatus(Status.ACTIVE);
       return response.send("Plans fetched successfully", plans, HttpStatus.OK);
   }
}