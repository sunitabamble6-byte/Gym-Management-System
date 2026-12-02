package com.sunita.entities;

import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Entity
@Data
public class Payment {
	    @Id
	    @GeneratedValue(strategy = GenerationType.AUTO)
	    private long id;

	    @Positive(message = "Amount must be greater than 0")
	    private Double amount;

	    private LocalDate paymentDate;

	    // CASH / UPI / CARD (admin records) or ONLINE (Razorpay)
	    @Column(nullable = false)
	    private String paymentMethod;

	    // PENDING / SUCCESS / FAILED
	    @Column(nullable = false)
	    private String paymentStatus;

	    // razorpay payment id for online payments, generated id for offline payments
	    @Column(unique = true)
	    private String transactionId;

	    // razorpay order id (only for online payments)
	    private String razorpayOrderId;

	    @ManyToOne
	    @JoinColumn(name = "member_id")
	    private Member member;

	    // which membership this payment is for
	    @ManyToOne
	    @JoinColumn(name = "membership_id")
	    @JsonIgnoreProperties("member")
	    private Membership membership;
}