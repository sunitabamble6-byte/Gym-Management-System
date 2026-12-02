package com.sunita.services;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import com.sunita.entities.Member;
import com.sunita.entities.Membership;
import com.sunita.entities.MembershipPlan;
import com.sunita.enums.Status;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.MembershipPlanRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.MembershipSpecification;

@Service
public class MembershipService {
	
	@Autowired
	MembershipRepository membershipRepository;
	
	@Autowired
    MemberRepository memberRepository;
	
	@Autowired
	Response response;
	
	@Autowired
	MembershipPlanRepository planRepository;

    
                   // ---------- Admin ----------
     public ResponseEntity<CustomResponse> getMembershipById(long id) {
    	Optional<Membership> optionalMembership = membershipRepository.findById(id);
    	if (optionalMembership.isPresent()) {
    		return response.send("Membership found successfully", optionalMembership.get(), HttpStatus.OK);
    		}
    	return response.send("Membership not found with id: " + id, null, HttpStatus.NOT_FOUND);
    	}

     public ResponseEntity<CustomResponse> addMembership(Membership membership)
     {
         
         if (membership.getMember() == null)
         {
             return response.send("Member is required", null, HttpStatus.BAD_REQUEST);
         }
         Optional<Member> optMember = memberRepository.findById(membership.getMember().getId());
         if (optMember.isEmpty())
         {
             return response.send("Member not found", null, HttpStatus.NOT_FOUND);
         }

         // plan is required and must exist
         if (membership.getPlan() == null)
         {
             return response.send("Plan is required", null, HttpStatus.BAD_REQUEST);
         }
         Optional<MembershipPlan> optPlan = planRepository.findById(membership.getPlan().getId());
         if (optPlan.isEmpty())
         {
             return response.send("Plan not found", null, HttpStatus.NOT_FOUND);
         }
         MembershipPlan plan = optPlan.get();

         if (plan.getStatus() != Status.ACTIVE)
         {
             return response.send("This plan is not active", null, HttpStatus.BAD_REQUEST);
         }

         // start date: today if not sent
         LocalDate startDate = membership.getStartDate() != null ? membership.getStartDate() : LocalDate.now();

         // one running membership per member
         if (membershipRepository.existsByMemberIdAndStatusAndEndDateGreaterThanEqual(
                 optMember.get().getId(), Status.ACTIVE, startDate))
         {
             return response.send("Member already has an active membership", null, HttpStatus.CONFLICT);
         }

         membership.setMember(optMember.get());
         membership.setPlan(plan);
         membership.setStartDate(startDate);
         membership.setEndDate(startDate.plusMonths(plan.getDurationMonths()));   // calculated, not typed
         membership.setStatus(Status.ACTIVE);

         Membership saved = membershipRepository.save(membership);
         return response.send("Membership added successfully", saved, HttpStatus.CREATED);
     }
      
     public ResponseEntity<CustomResponse> updateMembership(long id, Membership updated)
     {
         Optional<Membership> optMembership = membershipRepository.findById(id);
         if (optMembership.isEmpty())
         {
             return response.send("Membership not found", null, HttpStatus.NOT_FOUND);
         }
         Membership existing = optMembership.get();

         // plan: change only if a new one is sent, otherwise keep the old one
         if (updated.getPlan() != null)
         {
             Optional<MembershipPlan> optPlan = planRepository.findById(updated.getPlan().getId());
             if (optPlan.isEmpty())
             {
                 return response.send("Plan not found", null, HttpStatus.NOT_FOUND);
             }
             existing.setPlan(optPlan.get());
         }

         if (existing.getPlan() == null)
         {
             return response.send("Plan is required", null, HttpStatus.BAD_REQUEST);
         }

         // start date: change only if sent
         if (updated.getStartDate() != null)
         {
             existing.setStartDate(updated.getStartDate());
         }
         if (existing.getStartDate() == null)
         {
             existing.setStartDate(LocalDate.now());
         }

         // end date is always recalculated from start date + plan duration
         existing.setEndDate(existing.getStartDate().plusMonths(existing.getPlan().getDurationMonths()));

         // status: change only if sent (ACTIVE / INACTIVE)
         if (updated.getStatus() != null)
         {
             existing.setStatus(updated.getStatus());
         }

         // the member of a membership cannot be changed here, so it is never touched

         Membership saved = membershipRepository.save(existing);
         return response.send("Membership updated successfully", saved, HttpStatus.OK);
     }
     
       public ResponseEntity<CustomResponse> deleteMembership(long id) {
    	   Optional<Membership> optionalMembership = membershipRepository.findById(id);
    	   if (optionalMembership.isEmpty()) {
    		   return response.send("Membership not found with id: " + id, null, HttpStatus.NOT_FOUND);
            }
            Membership membership = optionalMembership.get();
            membershipRepository.delete(membership);
            return response.send("Membership deleted successfully", membership, HttpStatus.OK);
        }

                      // ---------- Member ----------
       public ResponseEntity<CustomResponse> getMyMemberships(String name) {
			Optional<Member> optionalMember = memberRepository.findByUserUsername(name);
           if (optionalMember.isEmpty()) {
               return response.send("Member profile not found", null, HttpStatus.NOT_FOUND);
           }
           List<Membership> list = membershipRepository.findByMemberId(optionalMember.get().getId());
           return response.send("Your memberships fetched successfully", list, HttpStatus.OK);
		}
       

        
                                   // ---------- Admin Search,sort,filter----------
        public ResponseEntity<CustomResponse> searchMemberships(String planName, String memberName, Status status, String feesSort, String endDateSort)
        {
        	Specification<Membership> spec = Specification
        			.where(MembershipSpecification.containsPlanNameAs(planName))
        			.and(MembershipSpecification.containsMemberNameAs(memberName))
        			.and(MembershipSpecification.hasStatus(status))
        			.and(MembershipSpecification.sortByFees(feesSort))
        			.and(MembershipSpecification.sortByEndDate(endDateSort));
        	
        	List<Membership> list = membershipRepository.findAll(spec);
        	return response.send("Memberships fetched successfully", list, HttpStatus.OK);
        }



		
        
 }


