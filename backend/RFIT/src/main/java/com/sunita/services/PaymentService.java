package com.sunita.services;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.sunita.dtos.OnlinePaymentDTO;
import com.sunita.entities.Member;
import com.sunita.entities.Membership;
import com.sunita.entities.Payment;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.repositories.PaymentRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.PaymentSpecification;

@Service
public class PaymentService {

	@Autowired
	PaymentRepository paymentRepository;

	@Autowired
	MemberRepository memberRepository;

	@Autowired
	MembershipRepository membershipRepository;

	@Autowired
	Response response;

	// razorpay keys come from application.properties (never send the secret to the frontend)
	@Value("${razorpay.key.id}")
	private String keyId;

	@Value("${razorpay.key.secret}")
	private String keySecret;

	             // ---------- Admin ----------
	public ResponseEntity<CustomResponse> searchPayments(String memberName, String status, String method,
	                                                     String sortField, String sortDirection)
	{
		Specification<Payment> spec = Specification
				.where(PaymentSpecification.containsMemberNameAs(memberName))
				.and(PaymentSpecification.hasStatus(status))
				.and(PaymentSpecification.hasMethod(method))
				.and(PaymentSpecification.sortBy(sortField, sortDirection));

		List<Payment> list = paymentRepository.findAll(spec);
		return response.send("Payments fetched successfully", list, HttpStatus.OK);
	}

	// admin records a payment taken at the counter (CASH / UPI / CARD)
	public ResponseEntity<CustomResponse> addPayment(Payment payment)
	{
		// membership is required and must exist
		if (payment.getMembership() == null)
		{
			return response.send("Membership is required", null, HttpStatus.BAD_REQUEST);
		}
		Optional<Membership> optMembership = membershipRepository.findById(payment.getMembership().getId());
		if (optMembership.isEmpty())
		{
			return response.send("Membership not found", null, HttpStatus.NOT_FOUND);
		}
		Membership membership = optMembership.get();

		// only offline methods here, ONLINE is done by the member through razorpay
		String method = payment.getPaymentMethod() == null ? "" : payment.getPaymentMethod().toUpperCase();
		if (!method.equals("CASH") && !method.equals("UPI") && !method.equals("CARD"))
		{
			return response.send("Payment method must be CASH, UPI or CARD", null, HttpStatus.BAD_REQUEST);
		}

		// one paid payment per membership
		if (paymentRepository.existsByMembershipIdAndPaymentStatus(membership.getId(), "SUCCESS"))
		{
			return response.send("This membership is already paid", null, HttpStatus.CONFLICT);
		}

		// amount: use the one sent, otherwise the plan fees
		Double amount = payment.getAmount();
		if (amount == null && membership.getPlan() != null)
		{
			amount = membership.getPlan().getFees();
		}
		if (amount == null || amount <= 0)
		{
			return response.send("Amount must be greater than 0", null, HttpStatus.BAD_REQUEST);
		}

		// if the member had started an online payment and left it, reuse that pending row
		Payment newPayment = paymentRepository
				.findFirstByMembershipIdAndPaymentStatus(membership.getId(), "PENDING")
				.orElse(new Payment());

		newPayment.setMember(membership.getMember());
		newPayment.setMembership(membership);
		newPayment.setAmount(amount);
		newPayment.setPaymentMethod(method);
		newPayment.setPaymentStatus("SUCCESS");
		newPayment.setPaymentDate(LocalDate.now());
		newPayment.setTransactionId("OFF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

		Payment saved = paymentRepository.save(newPayment);
		return response.send("Payment recorded successfully", saved, HttpStatus.CREATED);
	}

	public ResponseEntity<CustomResponse> deletePayment(long id)
	{
		Optional<Payment> optPayment = paymentRepository.findById(id);
		if (optPayment.isEmpty())
		{
			return response.send("Payment not found with id: " + id, null, HttpStatus.NOT_FOUND);
		}
		Payment payment = optPayment.get();
		paymentRepository.delete(payment);
		return response.send("Payment deleted successfully", payment, HttpStatus.OK);
	}

	             // ---------- Member : online payment (Razorpay) ----------

	// step 1: member clicks "Pay now" -> create an order on razorpay
	public ResponseEntity<CustomResponse> createOrder(String username, OnlinePaymentDTO request)
	{
		Optional<Member> optMember = memberRepository.findByUserUsername(username);
		if (optMember.isEmpty())
		{
			return response.send("Member profile not found", null, HttpStatus.NOT_FOUND);
		}
		Member member = optMember.get();

		Optional<Membership> optMembership = membershipRepository.findById(request.getMembershipId());
		if (optMembership.isEmpty())
		{
			return response.send("Membership not found", null, HttpStatus.NOT_FOUND);
		}
		Membership membership = optMembership.get();

		// a member can pay only for his own membership
		if (membership.getMember() == null || membership.getMember().getId() != member.getId())
		{
			return response.send("This membership does not belong to you", null, HttpStatus.FORBIDDEN);
		}

		if (paymentRepository.existsByMembershipIdAndPaymentStatus(membership.getId(), "SUCCESS"))
		{
			return response.send("This membership is already paid", null, HttpStatus.CONFLICT);
		}

		// the amount always comes from the plan on the server, never from the browser
		if (membership.getPlan() == null || membership.getPlan().getFees() == null)
		{
			return response.send("Plan fees not found for this membership", null, HttpStatus.BAD_REQUEST);
		}
		double fees = membership.getPlan().getFees();
		long amountInPaise = Math.round(fees * 100);

		String orderId;
		try
		{
			Map<String, Object> body = new HashMap<>();
			body.put("amount", amountInPaise);
			body.put("currency", "INR");
			body.put("receipt", "membership_" + membership.getId());

			HttpHeaders headers = new HttpHeaders();
			headers.setContentType(MediaType.APPLICATION_JSON);
			headers.setBasicAuth(keyId, keySecret);

			Map<?, ?> razorpayResponse = new RestTemplate().postForObject(
					"https://api.razorpay.com/v1/orders",
					new HttpEntity<>(body, headers),
					Map.class);

			orderId = String.valueOf(razorpayResponse.get("id"));
		}
		catch (Exception e)
		{
			return response.send("Could not create payment order: " + e.getMessage(), null, HttpStatus.BAD_GATEWAY);
		}

		// keep one PENDING row per membership (reuse it if the member tries again)
		Payment payment = paymentRepository
				.findFirstByMembershipIdAndPaymentStatus(membership.getId(), "PENDING")
				.orElse(new Payment());

		payment.setMember(member);
		payment.setMembership(membership);
		payment.setAmount(fees);
		payment.setPaymentMethod("ONLINE");
		payment.setPaymentStatus("PENDING");
		payment.setPaymentDate(LocalDate.now());
		payment.setRazorpayOrderId(orderId);
		paymentRepository.save(payment);

		// only what the checkout popup needs
		Map<String, Object> data = new LinkedHashMap<>();
		data.put("orderId", orderId);
		data.put("amount", amountInPaise);
		data.put("currency", "INR");
		data.put("keyId", keyId);
		data.put("memberName", member.getName());
		data.put("email", member.getEmail());
		data.put("phone", member.getPhone());
		return response.send("Order created successfully", data, HttpStatus.OK);
	}

	// step 2: after the popup succeeds -> check the razorpay signature and mark SUCCESS
	public ResponseEntity<CustomResponse> verifyPayment(String username, OnlinePaymentDTO request)
	{
		if (request.getRazorpayOrderId() == null || request.getRazorpayPaymentId() == null
				|| request.getRazorpaySignature() == null)
		{
			return response.send("Payment details are missing", null, HttpStatus.BAD_REQUEST);
		}

		Optional<Member> optMember = memberRepository.findByUserUsername(username);
		if (optMember.isEmpty())
		{
			return response.send("Member profile not found", null, HttpStatus.NOT_FOUND);
		}

		Optional<Payment> optPayment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId());
		if (optPayment.isEmpty())
		{
			return response.send("Payment order not found", null, HttpStatus.NOT_FOUND);
		}
		Payment payment = optPayment.get();

		if (payment.getMember() == null || payment.getMember().getId() != optMember.get().getId())
		{
			return response.send("This payment does not belong to you", null, HttpStatus.FORBIDDEN);
		}

		// already verified (for example the member refreshed the page)
		if ("SUCCESS".equals(payment.getPaymentStatus()))
		{
			return response.send("Payment already verified", payment, HttpStatus.OK);
		}

		if (!isSignatureValid(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature()))
		{
			payment.setPaymentStatus("FAILED");
			paymentRepository.save(payment);
			return response.send("Payment verification failed", null, HttpStatus.BAD_REQUEST);
		}

		payment.setPaymentStatus("SUCCESS");
		payment.setTransactionId(request.getRazorpayPaymentId());
		payment.setPaymentDate(LocalDate.now());
		Payment saved = paymentRepository.save(payment);
		return response.send("Payment successful", saved, HttpStatus.OK);
	}

	// razorpay signature = HMAC_SHA256(orderId + "|" + paymentId, keySecret) as hex
	private boolean isSignatureValid(String orderId, String paymentId, String signature)
	{
		try
		{
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
			byte[] hash = mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));

			StringBuilder hex = new StringBuilder();
			for (byte b : hash)
			{
				hex.append(String.format("%02x", b));
			}
			return MessageDigest.isEqual(hex.toString().getBytes(StandardCharsets.UTF_8),
			                             signature.getBytes(StandardCharsets.UTF_8));
		}
		catch (Exception e)
		{
			return false;
		}
	}
}