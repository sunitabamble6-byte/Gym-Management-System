package com.sunita.specifications;

import org.springframework.data.jpa.domain.Specification;

import com.sunita.entities.Member;
import com.sunita.entities.Membership;
import com.sunita.entities.MembershipPlan;
import com.sunita.enums.Status;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;

public class MembershipSpecification {

    // search by plan name (Monthly, Gold...) -> like %name%
    public static Specification<Membership> containsPlanNameAs(String planName)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (planName == null || planName.isBlank())
            {
                return null;
            }
            // FIXED: the field in MembershipPlan is planName (not name)
            Join<Membership, MembershipPlan> planJoin = root.join("plan", JoinType.LEFT);
            return criteriaBuilder.like(criteriaBuilder.lower(planJoin.get("planName")),
                                        "%" + planName.toLowerCase() + "%");
        };
    }

    // search by member name
    public static Specification<Membership> containsMemberNameAs(String memberName)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (memberName == null || memberName.isBlank())
            {
                return null;
            }
            Join<Membership, Member> memberJoin = root.join("member");
            return criteriaBuilder.like(criteriaBuilder.lower(memberJoin.get("name")),
                                        "%" + memberName.toLowerCase() + "%");
        };
    }

    // filter by status (ACTIVE / INACTIVE)
    public static Specification<Membership> hasStatus(Status status)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (status == null)
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("status"), status);
        };
    }

    // sort by fees (fees is inside plan)
    public static Specification<Membership> sortByFees(String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (sortDirection == null || sortDirection.isBlank())
            {
                return null;
            }
            Join<Membership, MembershipPlan> planJoin = root.join("plan", JoinType.LEFT);
            if (sortDirection.equalsIgnoreCase("asc"))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(planJoin.get("fees")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(planJoin.get("fees")));
            }
            return null;
        };
    }

    // sort by end date (who is expiring first)
    public static Specification<Membership> sortByEndDate(String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (sortDirection == null || sortDirection.isBlank())
            {
                return null;
            }
            if (sortDirection.equalsIgnoreCase("asc"))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(root.get("endDate")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(root.get("endDate")));
            }
            return null;
        };
    }
}