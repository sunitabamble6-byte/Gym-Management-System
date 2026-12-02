package com.sunita.dtos;

import lombok.Data;

// used for both online payment calls:
//   create-order -> only membershipId is sent
//   verify       -> razorpayOrderId, razorpayPaymentId, razorpaySignature are sent
@Data
public class OnlinePaymentDTO {
	private long membershipId;
	private String razorpayOrderId;
	private String razorpayPaymentId;
	private String razorpaySignature;
}