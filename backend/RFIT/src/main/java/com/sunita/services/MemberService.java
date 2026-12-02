package com.sunita.services;

import java.security.Principal;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;
import com.sunita.entities.Member;
import com.sunita.entities.Trainer;
import com.sunita.entities.User;
import com.sunita.enums.Status;
import com.sunita.repositories.AttendanceRepository;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.repositories.PaymentRepository;
import com.sunita.repositories.TrainerRepository;
import com.sunita.repositories.UserRepository;
import com.sunita.repositories.WorkoutPlanRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.MemberSpecification;
import java.io.IOException;
import java.nio.file.*;
import jakarta.transaction.Transactional;

@Service
public class MemberService {

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WorkoutPlanRepository workoutPlanRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private MembershipRepository membershipRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private Response response;


    // ADMIN SIDE

    // Get all members
    public ResponseEntity<CustomResponse> getAllMember() {
        List<Member> members = memberRepository.findAll();
        return response.send( "Following member found!",members,HttpStatus.OK);
    }


    // Add member
    public ResponseEntity<CustomResponse> addMember(Member member) {
    	Member savedMember = memberRepository.save(member);
        return response.send("Member added successfully",savedMember,HttpStatus.OK);
    }


    // Get member by id
    public ResponseEntity<CustomResponse> getMember(long id) {

        Optional<Member> optionalMember = memberRepository.findById(id);
        if (optionalMember.isPresent()) {
        	Member member = optionalMember.get();
        	return response.send("Member found successfully",member,HttpStatus.OK);
        } 
        else 
        {
             return response.send("Member not found with id: " + id,null, HttpStatus.NOT_FOUND);
        }
    }


    // Update member by id (Admin)
    public ResponseEntity<CustomResponse> updateMember( long id, Member member) {

        Optional<Member> optionalMember = memberRepository.findById(id);

        if (optionalMember.isPresent()) {
        	Member existing = optionalMember.get();

            existing.setName(member.getName());
            existing.setPhone(member.getPhone());
            existing.setEmail(member.getEmail());
            existing.setAge(member.getAge());
            existing.setGender(member.getGender());
            existing.setAddress(member.getAddress());
            existing.setWeight(member.getWeight());
            existing.setHeight(member.getHeight());
            existing.setJoiningDate(member.getJoiningDate());
            existing.setStatus(member.getStatus());

            // assign / change / remove the trainer of this member
            if (member.getTrainer() != null)
            {
                Optional<Trainer> optionalTrainer = trainerRepository.findById(member.getTrainer().getId());
                if (optionalTrainer.isEmpty())
                {
                    return response.send("Trainer not found with id: " + member.getTrainer().getId(),
                                         null, HttpStatus.NOT_FOUND);
                }
                existing.setTrainer(optionalTrainer.get());
            }
            else
            {
                existing.setTrainer(null);
            }

            Member updatedMember = memberRepository.save(existing);
            return response.send("Member updated successfully",updatedMember, HttpStatus.OK);
        } 
        else 
        {
        	return response.send("Member not found with id: " + id,null,HttpStatus.NOT_FOUND);
        }
    }


 // Delete member by id
    @Transactional
    public ResponseEntity<CustomResponse> deleteMember(long id) {

        Optional<Member> optionalMember = memberRepository.findById(id);

        if (optionalMember.isPresent()) {
            Member member = optionalMember.get();

            if (paymentRepository.existsByMemberId(id)) {
                return response.send("Cannot delete: this member has payment records", null, HttpStatus.BAD_REQUEST);
            }
            if (membershipRepository.existsByMemberId(id)) {
                return response.send("Cannot delete: this member has memberships", null, HttpStatus.BAD_REQUEST);
            }
            if (attendanceRepository.existsByMemberId(id)) {
                return response.send("Cannot delete: this member has attendance records", null, HttpStatus.BAD_REQUEST);
            }
            if (workoutPlanRepository.existsByMemberId(id)) {
                return response.send("Cannot delete: this member has workout plans", null, HttpStatus.BAD_REQUEST);
            }

            User user = member.getUser();
            if (user != null) {
                user.setMember(null);   // clear the back-reference
            }
            member.setUser(null);       // clear the link from the member side

            memberRepository.delete(member);

            return response.send("Member deleted successfully", null, HttpStatus.OK);
        }
        else {
            return response.send("Member not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
    }
    
 // Admin search, sort, filter
    public ResponseEntity<CustomResponse> searchMembers(String searchBy, String search, Status status,
                                                        String sortBy, String sortDirection)
    {
        Specification<Member> spec = Specification
                .where(MemberSpecification.containsAs(searchBy, search))
                .and(MemberSpecification.hasStatus(status))
                .and(MemberSpecification.sortBy(sortBy, sortDirection));

        List<Member> members = memberRepository.findAll(spec);
        return response.send("Members fetched successfully", members, HttpStatus.OK);
    }


    // MEMBER SIDE

    // View own profile

    public ResponseEntity<CustomResponse> getMemberProfile(String username) {

    Optional<User> user = userRepository.findByUsername(username);
    if (user.isPresent()) {
    	Optional<Member> optionalMember = memberRepository.findByUserId(user.get().getId());
        if (optionalMember.isPresent()) {
        	return response.send("Member profile fetched successfully",optionalMember.get(),HttpStatus.OK);
        	} else {
        		return response.send("Member profile not found",null,HttpStatus.NOT_FOUND);
        }

    } else {
    	return response.send( "User not found",null,HttpStatus.NOT_FOUND );
    }
}



    // Update own profile
    public ResponseEntity<CustomResponse> updateMemberProfile(String username, Member member) {

        Optional<User> user = userRepository.findByUsername(username);

        if (user.isPresent()) {

            Optional<Member> optionalMember = memberRepository.findByUserId(user.get().getId());

            if (optionalMember.isPresent()) {
            	Member existing = optionalMember.get();

                existing.setName(member.getName());
                existing.setPhone(member.getPhone());
                existing.setEmail(member.getEmail());
                existing.setAge(member.getAge());
                existing.setGender(member.getGender());
                existing.setAddress(member.getAddress());
                existing.setWeight(member.getWeight());
                existing.setHeight(member.getHeight());

                Member updatedMember = memberRepository.save(existing);

                return response.send("Member profile updated successfully", updatedMember, HttpStatus.OK);
                } 
            else 
            {
            	return response.send("Member profile not found",null,HttpStatus.NOT_FOUND);
            }
        } 
        else 
        {
        	return response.send( "User not found",null,HttpStatus.NOT_FOUND);
        }
    }


    // View own workout plans
    public ResponseEntity<CustomResponse> getMyWorkoutPlans(
            String username) {

        Optional<User> user = userRepository.findByUsername(username);

        if (user.isPresent()) {

            Optional<Member> optionalMember = memberRepository.findByUserId( user.get().getId());

            if (optionalMember.isPresent()) {
            	Member member = optionalMember.get();
                return response.send( "Workout plans fetched successfully", workoutPlanRepository.findByMemberId( member.getId()),HttpStatus.OK);
            } else 
            {
            	return response.send("Member not found",null,HttpStatus.NOT_FOUND);
            }
        } else 
        {
        	return response.send( "User not found",null,HttpStatus.NOT_FOUND);
        }
    }


    // View own membership
    public ResponseEntity<CustomResponse> getMyMembership(String username) {

        Optional<User> user = userRepository.findByUsername(username);
        if (user.isPresent()) {

            Optional<Member> optionalMember = memberRepository.findByUserId(user.get().getId());
            if (optionalMember.isPresent()) {
            	Member member = optionalMember.get();
            	return response.send("Membership details fetched successfully", membershipRepository.findByMemberId(member.getId()), HttpStatus.OK);
            } 
            else 
            {
            	return response.send("Member not found",null, HttpStatus.NOT_FOUND);
            }
        } 
        else 
        {
        	return response.send("User not found",null, HttpStatus.NOT_FOUND);
        }
    }


    // View own payment history
    public ResponseEntity<CustomResponse> getMyPayments(
            String username) {

        Optional<User> user =
                userRepository.findByUsername(username);

        if (user.isPresent()) {

            Optional<Member> optionalMember =
                    memberRepository.findByUserId(
                            user.get().getId());

            if (optionalMember.isPresent()) {

                Member member = optionalMember.get();

                return response.send(
                        "Payment history fetched successfully",
                        paymentRepository.findByMemberId(
                                member.getId()),
                        HttpStatus.OK);
            } else {

                return response.send(
                        "Member not found",
                        null,
                        HttpStatus.NOT_FOUND);
            }
        } else {

            return response.send(
                    "User not found",
                    null,
                    HttpStatus.NOT_FOUND);
        }
    }
    
    public ResponseEntity<CustomResponse> uploadPhoto(Principal principal, MultipartFile file) {
        Optional<Member> optional = memberRepository.findByUserUsername(principal.getName());
        if (optional.isEmpty()) {
            return response.send("Member not found", null, HttpStatus.NOT_FOUND);
        }
        if (file.isEmpty() || file.getContentType() == null
                || !file.getContentType().startsWith("image/")) {
            return response.send("Please upload an image file", null, HttpStatus.BAD_REQUEST);
        }
        try {
            Member member = optional.get();
            String fileName = "m" + member.getId() + "_" + System.currentTimeMillis() + "_"
                    + StringUtils.cleanPath(file.getOriginalFilename());
            Path dir = Paths.get("uploads");
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);

            member.setProfileImage(fileName);
            memberRepository.save(member);
            return response.send("Photo uploaded", fileName, HttpStatus.OK);
        } catch (IOException e) {
            return response.send("Upload failed", null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}