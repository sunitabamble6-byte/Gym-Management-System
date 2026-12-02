package com.sunita.specifications;

import java.time.LocalDate;

import org.springframework.data.jpa.domain.Specification;

import com.sunita.entities.Attendance;
import com.sunita.enums.AttendanceStatus;

public class AttendanceSpecification
{
    // search by member name -> like %name%
    public static Specification<Attendance> containsMemberNameAs(String memberName)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (memberName == null || memberName.isBlank())
            {
                return null;
            }
            return criteriaBuilder.like(criteriaBuilder.lower(root.get("member").get("name")), "%" + memberName.toLowerCase() + "%");
        };
    }

    // filter by status (PRESENT / ABSENT)
    public static Specification<Attendance> hasStatus(AttendanceStatus status)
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

    // filter by date range (from and to both optional)
    public static Specification<Attendance> dateFrom(LocalDate fromDate)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (fromDate == null)
            {
                return null;
            }
            return criteriaBuilder.greaterThanOrEqualTo(root.get("attendanceDate"), fromDate);
        };
    }

    public static Specification<Attendance> dateTo(LocalDate toDate)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (toDate == null)
            {
                return null;
            }
            return criteriaBuilder.lessThanOrEqualTo(root.get("attendanceDate"), toDate);
        };
    }

    // sort by date (default latest first)
    public static Specification<Attendance> sortByDate(String sortDirection)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            if (sortDirection != null && sortDirection.equalsIgnoreCase("asc"))
            {
                criteriaQuery.orderBy(criteriaBuilder.asc(root.get("attendanceDate")));
            }
            else
            {
                criteriaQuery.orderBy(criteriaBuilder.desc(root.get("attendanceDate")));
            }
            return null;
        };
    }

    // trainer side -> only the attendance of this trainer's own members
    public static Specification<Attendance> belongsToTrainer(long trainerId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            return criteriaBuilder.equal(root.get("member").get("trainer").get("id"), trainerId);
        };
    }

    // filter by one member
    public static Specification<Attendance> hasMemberId(Long memberId)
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

    // member side -> only my own attendance
    public static Specification<Attendance> belongsToMember(long memberId)
    {
        return (root, criteriaQuery, criteriaBuilder) ->
        {
            return criteriaBuilder.equal(root.get("member").get("id"), memberId);
        };
    }
}