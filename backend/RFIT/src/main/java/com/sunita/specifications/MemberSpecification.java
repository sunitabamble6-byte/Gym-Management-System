package com.sunita.specifications;

import org.springframework.data.jpa.domain.Specification;

import com.sunita.entities.Member;
import com.sunita.enums.Gender;
import com.sunita.enums.Status;

import jakarta.persistence.criteria.Expression;

public class MemberSpecification
{
	// admin search: by name / phone / email -> like %text%
	public static Specification<Member> containsAs(String searchBy, String search)
	{
	    return (root, criteriaQuery, criteriaBuilder) ->
	    {
	        if (search == null || search.isBlank())
	        {
	            return null;
	        }
	        String field = "name";
	        if ("phone".equalsIgnoreCase(searchBy))
	        {
	            field = "phone";
	        }
	        else if ("email".equalsIgnoreCase(searchBy))
	        {
	            field = "email";
	        }
	        String text = "%" + search.toLowerCase() + "%";
	        return criteriaBuilder.like(criteriaBuilder.lower(root.get(field)), text);
	    };
	}
    // trainer sees only the members assigned to him
    public static Specification<Member> hasTrainerId(long trainerId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("trainer").get("id"), trainerId);
    }

    // search by name or phone -> like %text%
    public static Specification<Member> containsNameOrPhoneAs(String search)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (search == null || search.isBlank())
            {
                return null;
            }
            String text = "%" + search.toLowerCase() + "%";
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), text),
                    criteriaBuilder.like(root.get("phone"), text));
        };
    }

    // filter by status (ACTIVE / INACTIVE)
    public static Specification<Member> hasStatus(Status status)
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

    // filter by gender (MALE / FEMALE / OTHER)
    public static Specification<Member> hasGender(Gender gender)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (gender == null)
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("gender"), gender);
        };
    }

    // sort by name / joiningDate / age (default name, a to z), id is the tie breaker
    public static Specification<Member> sortBy(String sortField, String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            Expression<?> sortExpression;
            if ("joiningDate".equalsIgnoreCase(sortField))
            {
                sortExpression = root.get("joiningDate");
            }
            else if ("age".equalsIgnoreCase(sortField))
            {
                sortExpression = root.get("age");
            }
            else
            {
                sortExpression = criteriaBuilder.lower(root.get("name"));
            }

            if ("desc".equalsIgnoreCase(sortDirection))
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(sortExpression), criteriaBuilder.asc(root.get("id")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(sortExpression), criteriaBuilder.asc(root.get("id")));
            }
            return null;
        };
    }
}