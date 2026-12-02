package com.sunita.controllers;

import java.security.Principal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.sunita.dtos.OnlinePaymentDTO;
import com.sunita.entities.Payment;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.PaymentService;

@RestController
@RequestMapping("/api/v1")
public class PaymentController {

	@Autowired
	PaymentService paymentService;

	// ---------- ADMIN - SEARCH SORT FILTER ----------
	@GetMapping("/admin/payments")
	public ResponseEntity<CustomResponse> searchPayments(
			@RequestParam(required = false) String memberName,
			@RequestParam(required = false) String status,
			@RequestParam(required = false) String method,
			@RequestParam(required = false) String sortField,
			@RequestParam(required = false) String sortDirection)
	{
		return paymentService.searchPayments(memberName, status, method, sortField, sortDirection);
	}

	// ---------- ADMIN ----------
	@PostMapping("/admin/payments")
	public ResponseEntity<CustomResponse> addPayment(@RequestBody Payment payment)
	{
		return paymentService.addPayment(payment);
	}

	@DeleteMapping("/admin/payments/{id}")
	public ResponseEntity<CustomResponse> deletePayment(@PathVariable long id)
	{
		return paymentService.deletePayment(id);
	}

	// ---------- MEMBER : online payment ----------
	// (the member's payment history is already GET /member/payments in MemberController)
	@PostMapping("/member/payments/create-order")
	public ResponseEntity<CustomResponse> createOrder(@RequestBody OnlinePaymentDTO request, Principal principal)
	{
		return paymentService.createOrder(principal.getName(), request);
	}

	@PostMapping("/member/payments/verify")
	public ResponseEntity<CustomResponse> verifyPayment(@RequestBody OnlinePaymentDTO request, Principal principal)
	{
		return paymentService.verifyPayment(principal.getName(), request);
	}
}