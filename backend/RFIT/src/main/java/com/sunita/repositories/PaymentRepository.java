package com.sunita.repositories;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sunita.entities.Payment;

@Repository
public interface PaymentRepository  extends JpaRepository <Payment, Long>{
	List<Payment> findByMemberId(long memberId);

	List<Payment> findAll(Specification<Payment> spec);
	

	Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

	Optional<Payment> findFirstByMembershipIdAndPaymentStatus(long membershipId, String paymentStatus);

	boolean existsByMembershipIdAndPaymentStatus(long membershipId, String paymentStatus);
	
	boolean existsByMemberId(long memberId);

}