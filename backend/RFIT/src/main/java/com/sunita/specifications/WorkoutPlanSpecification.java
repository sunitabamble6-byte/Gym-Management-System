package com.sunita.specifications;

import java.time.DayOfWeek;

import org.springframework.data.jpa.domain.Specification;

import com.sunita.entities.Member;
import com.sunita.entities.WorkoutPlan;

import jakarta.persistence.criteria.Join;

public class WorkoutPlanSpecification
{
    // member sees only own workout plans
    public static Specification<WorkoutPlan> hasMemberId(long memberId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("member").get("id"), memberId);
    }

    // trainer sees only the plans he created
    public static Specification<WorkoutPlan> hasTrainerId(long trainerId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("trainer").get("id"), trainerId);
    }

    // search by plan name or exercise name -> like %text%  (member side)
    public static Specification<WorkoutPlan> containsPlanOrExerciseAs(String search)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (search == null || search.isBlank())
            {
                return null;
            }
            String text = "%" + search.toLowerCase() + "%";
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("planName")), text),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("exerciseName")), text));
        };
    }

    // search by member name or plan name -> like %text%  (trainer side)
    public static Specification<WorkoutPlan> containsMemberOrPlanNameAs(String search)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (search == null || search.isBlank())
            {
                return null;
            }
            String text = "%" + search.toLowerCase() + "%";
            Join<WorkoutPlan, Member> memberJoin = root.join("member");
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(memberJoin.get("name")), text),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("planName")), text));
        };
    }

    // filter by one member (optional)
    public static Specification<WorkoutPlan> filterByMember(Long memberId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (memberId == null)
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("member").get("id"), memberId);
        };
    }

    // filter by day (MONDAY ... SUNDAY)
    public static Specification<WorkoutPlan> hasDay(DayOfWeek day)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (day == null)
            {
                return null;
            }
            return criteriaBuilder.equal(root.get("dayOfWeek"), day);
        };
    }

    // sort by start date (default latest first)
    public static Specification<WorkoutPlan> sortByStartDate(String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (sortDirection != null && sortDirection.equalsIgnoreCase("asc"))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(root.get("startDate")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(root.get("startDate")));
            }
            return null;
        };
    }

  
 // sort by id (ids increase with creation order, so latest first by default)
    public static Specification<WorkoutPlan> sortById(String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (sortDirection != null && sortDirection.equalsIgnoreCase("asc"))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(root.get("id")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(root.get("id")));
            }
            return null;
        };
    }
}