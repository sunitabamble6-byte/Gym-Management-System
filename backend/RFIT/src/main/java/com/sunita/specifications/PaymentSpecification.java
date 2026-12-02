package com.sunita.specifications;

import org.springframework.data.jpa.domain.Specification;

import com.sunita.entities.Member;
import com.sunita.entities.Payment;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Join;

public class PaymentSpecification
{
    // search by member name -> like %name%
    public static Specification<Payment> containsMemberNameAs(String memberName)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (memberName == null || memberName.isBlank())
            {
                return null;
            }
            Join<Payment, Member> memberJoin = root.join("member");
            return criteriaBuilder.like(criteriaBuilder.lower(memberJoin.get("name")),
                                        "%" + memberName.toLowerCase() + "%");
        };
    }

    // filter by status (PENDING / SUCCESS / FAILED)
    public static Specification<Payment> hasStatus(String status)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (status == null || status.isBlank())
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("paymentStatus"), status.toUpperCase());
        };
    }

    // filter by method (CASH / UPI / CARD / ONLINE)
    public static Specification<Payment> hasMethod(String method)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (method == null || method.isBlank())
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("paymentMethod"), method.toUpperCase());
        };
    }

    // sort by paymentDate / amount (default: newest first), id is the tie breaker
    public static Specification<Payment> sortBy(String sortField, String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            Expression<?> sortExpression;
            if ("amount".equalsIgnoreCase(sortField))
            {
                sortExpression = root.get("amount");
            }
            else if ("paymentDate".equalsIgnoreCase(sortField))
            {
                sortExpression = root.get("paymentDate");
            }
            else
            {
                sortExpression = root.get("id");
            }

            if ("asc".equalsIgnoreCase(sortDirection))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(sortExpression), criteriaBuilder.asc(root.get("id")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(sortExpression), criteriaBuilder.desc(root.get("id")));
            }
            return null;
        };
    }
}