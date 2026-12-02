package com.sunita.services;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.sunita.entities.Attendance;
import com.sunita.entities.Member;
import com.sunita.entities.Trainer;
import com.sunita.enums.AttendanceStatus;
import com.sunita.enums.Status;
import com.sunita.repositories.AttendanceRepository;
import com.sunita.repositories.MemberRepository;
import com.sunita.repositories.MembershipRepository;
import com.sunita.repositories.TrainerRepository;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.response_wrapper.Response;
import com.sunita.specifications.AttendanceSpecification;

@Service
public class AttendanceService
{
    @Autowired
    AttendanceRepository attendanceRepository;

    @Autowired
    MemberRepository memberRepository;

    @Autowired
    MembershipRepository membershipRepository;
    
    @Autowired
    TrainerRepository trainerRepository;
    
    @Autowired
    Response response;

    // ================= ADMIN =================

    // search / filter / sort
    public ResponseEntity<CustomResponse> searchAttendance(String memberName, AttendanceStatus status,
                                                           LocalDate fromDate, LocalDate toDate,
                                                           String sortDirection)
    {
        Specification<Attendance> spec = Specification
                .where(AttendanceSpecification.containsMemberNameAs(memberName))
                .and(AttendanceSpecification.hasStatus(status))
                .and(AttendanceSpecification.dateFrom(fromDate))
                .and(AttendanceSpecification.dateTo(toDate))
                .and(AttendanceSpecification.sortByDate(sortDirection));

        List<Attendance> attendances = attendanceRepository.findAll(spec);
        return response.send("Attendance records fetched successfully", attendances, HttpStatus.OK);
    }

    public ResponseEntity<CustomResponse> getAttendanceById(long id)
    {
        Optional<Attendance> optionalAttendance = attendanceRepository.findById(id);
        if (optionalAttendance.isPresent())
        {
            return response.send("Attendance found successfully", optionalAttendance.get(), HttpStatus.OK);
        }
        return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
    }

    public ResponseEntity<CustomResponse> getMemberAttendance(long memberId)
    {
        if (!memberRepository.existsById(memberId))
        {
            return response.send("Member not found with id: " + memberId, null, HttpStatus.NOT_FOUND);
        }
        List<Attendance> list = attendanceRepository.findByMemberIdOrderByAttendanceDateDesc(memberId);
        return response.send("Member attendance fetched successfully", list, HttpStatus.OK);
    }

    // admin marks attendance manually
    public ResponseEntity<CustomResponse> addAttendance(Attendance attendance)
    {
        if (attendance.getMember() == null)
        {
            return response.send("Member is required", null, HttpStatus.BAD_REQUEST);
        }
        Optional<Member> optionalMember = memberRepository.findById(attendance.getMember().getId());
        if (optionalMember.isEmpty())
        {
            return response.send("Member not found with id: " + attendance.getMember().getId(),
                                 null, HttpStatus.NOT_FOUND);
        }

        if (attendance.getAttendanceDate() == null)
        {
            attendance.setAttendanceDate(LocalDate.now());
        }
        if (attendanceRepository.existsByMemberIdAndAttendanceDate(optionalMember.get().getId(),
                                                                   attendance.getAttendanceDate()))
        {
            return response.send("Attendance already marked for this member on this date",
                                 null, HttpStatus.CONFLICT);
        }
        if (!isTimeValid(attendance.getCheckInTime(), attendance.getCheckOutTime()))
        {
            return response.send("Check-out time must be after check-in time", null, HttpStatus.BAD_REQUEST);
        }

        attendance.setMember(optionalMember.get());
        if (attendance.getStatus() == null)
        {
            attendance.setStatus(AttendanceStatus.PRESENT);
        }

        Attendance saved = attendanceRepository.save(attendance);
        return response.send("Attendance added successfully", saved, HttpStatus.CREATED);
    }

    public ResponseEntity<CustomResponse> updateAttendance(long id, Attendance attendance)
    {
        Optional<Attendance> optionalAttendance = attendanceRepository.findById(id);
        if (optionalAttendance.isEmpty())
        {
            return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
        Attendance existing = optionalAttendance.get();

        // date changed -> same member must not already have a record on the new date
        if (attendance.getAttendanceDate() != null
                && !attendance.getAttendanceDate().equals(existing.getAttendanceDate())
                && attendanceRepository.existsByMemberIdAndAttendanceDate(existing.getMember().getId(),
                                                                           attendance.getAttendanceDate()))
        {
            return response.send("Attendance already marked for this member on this date",
                                 null, HttpStatus.CONFLICT);
        }
        if (!isTimeValid(attendance.getCheckInTime(), attendance.getCheckOutTime()))
        {
            return response.send("Check-out time must be after check-in time", null, HttpStatus.BAD_REQUEST);
        }

        if (attendance.getAttendanceDate() != null)
        {
            existing.setAttendanceDate(attendance.getAttendanceDate());
        }
        existing.setCheckInTime(attendance.getCheckInTime());
        existing.setCheckOutTime(attendance.getCheckOutTime());
        if (attendance.getStatus() != null)
        {
            existing.setStatus(attendance.getStatus());
        }

        Attendance updated = attendanceRepository.save(existing);
        return response.send("Attendance updated successfully", updated, HttpStatus.OK);
    }

    public ResponseEntity<CustomResponse> deleteAttendance(long id)
    {
        Optional<Attendance> optionalAttendance = attendanceRepository.findById(id);
        if (optionalAttendance.isEmpty())
        {
            return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
        Attendance attendance = optionalAttendance.get();
        attendanceRepository.delete(attendance);
        return response.send("Attendance deleted successfully", attendance, HttpStatus.OK);
    }

    // ================= MEMBER =================

    // member sees only his own attendance (filter / sort)
    public ResponseEntity<CustomResponse> getMyAttendance(String username, AttendanceStatus status,
                                                          LocalDate fromDate, LocalDate toDate,
                                                          String sortDirection)
    {
        Optional<Member> optionalMember = memberRepository.findByUserUsername(username);
        if (optionalMember.isEmpty())
        {
            return response.send("Member profile not found", null, HttpStatus.NOT_FOUND);
        }

        Specification<Attendance> spec = Specification
                .where(AttendanceSpecification.belongsToMember(optionalMember.get().getId()))
                .and(AttendanceSpecification.hasStatus(status))
                .and(AttendanceSpecification.dateFrom(fromDate))
                .and(AttendanceSpecification.dateTo(toDate))
                .and(AttendanceSpecification.sortByDate(sortDirection));

        List<Attendance> list = attendanceRepository.findAll(spec);
        return response.send("Your attendance fetched successfully", list, HttpStatus.OK);
    }

    // ================= HELPER =================
    private boolean isTimeValid(LocalTime checkIn, LocalTime checkOut)
    {
        if (checkIn == null || checkOut == null)
        {
            return true;
        }
        return checkOut.isAfter(checkIn);
    }
    // Trainer marks attendance of his own member
    public ResponseEntity<CustomResponse> trainerMarkAttendance(String username, Attendance attendance)
    {
        Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        if (optTrainer.isEmpty())
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }
        Trainer trainer = optTrainer.get();

        if (attendance.getMember() == null)
        {
            return response.send("Member is required", null, HttpStatus.BAD_REQUEST);
        }

        Optional<Member> optMember = memberRepository.findById(attendance.getMember().getId());
        if (optMember.isEmpty())
        {
            return response.send("Member not found", null, HttpStatus.NOT_FOUND);
        }
        Member member = optMember.get();

        // trainer can mark only his own members
        if (member.getTrainer() == null || member.getTrainer().getId() != trainer.getId())
        {
            return response.send("This member is not assigned to you", null, HttpStatus.FORBIDDEN);
        }

        LocalDate date = attendance.getAttendanceDate() != null ? attendance.getAttendanceDate() : LocalDate.now();
        if (date.isAfter(LocalDate.now()))
        {
            return response.send("Cannot mark attendance for a future date", null, HttpStatus.BAD_REQUEST);
        }

        if (!isTimeValid(attendance.getCheckInTime(), attendance.getCheckOutTime()))
        {
            return response.send("Check-out time must be after check-in time", null, HttpStatus.BAD_REQUEST);
        }

        // one record per member per day
        if (attendanceRepository.existsByMemberIdAndAttendanceDate(member.getId(), date))
        {
            return response.send("Attendance already marked for this date", null, HttpStatus.CONFLICT);
        }

        attendance.setMember(member);
        attendance.setAttendanceDate(date);
        if (attendance.getStatus() == AttendanceStatus.PRESENT && attendance.getCheckInTime() == null)
        {
            attendance.setCheckInTime(LocalTime.now());
        }

        Attendance saved = attendanceRepository.save(attendance);
        return response.send("Attendance marked successfully", saved, HttpStatus.CREATED);
    }

    // Trainer gets one attendance record of his own member (for the update page)
    public ResponseEntity<CustomResponse> trainerGetAttendanceById(String username, long id)
    {
        Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        if (optTrainer.isEmpty())
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }

        Optional<Attendance> optAttendance = attendanceRepository.findById(id);
        if (optAttendance.isEmpty())
        {
            return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
        Attendance attendance = optAttendance.get();

        Trainer memberTrainer = attendance.getMember().getTrainer();
        if (memberTrainer == null || memberTrainer.getId() != optTrainer.get().getId())
        {
            return response.send("This member is not assigned to you", null, HttpStatus.FORBIDDEN);
        }
        return response.send("Attendance found successfully", attendance, HttpStatus.OK);
    }

    // Trainer updates attendance of his own member (date, times, status)
    public ResponseEntity<CustomResponse> trainerUpdateAttendance(String username, long id, Attendance updated)
    {
        Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        if (optTrainer.isEmpty())
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }

        Optional<Attendance> optAttendance = attendanceRepository.findById(id);
        if (optAttendance.isEmpty())
        {
            return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
        Attendance existing = optAttendance.get();

        Trainer memberTrainer = existing.getMember().getTrainer();
        if (memberTrainer == null || memberTrainer.getId() != optTrainer.get().getId())
        {
            return response.send("This member is not assigned to you", null, HttpStatus.FORBIDDEN);
        }

        if (updated.getAttendanceDate() != null)
        {
            if (updated.getAttendanceDate().isAfter(LocalDate.now()))
            {
                return response.send("Cannot mark attendance for a future date", null, HttpStatus.BAD_REQUEST);
            }
            // date changed -> same member must not already have a record on the new date
            if (!updated.getAttendanceDate().equals(existing.getAttendanceDate())
                    && attendanceRepository.existsByMemberIdAndAttendanceDate(existing.getMember().getId(),
                                                                               updated.getAttendanceDate()))
            {
                return response.send("Attendance already marked for this member on this date",
                                     null, HttpStatus.CONFLICT);
            }
            existing.setAttendanceDate(updated.getAttendanceDate());
        }
        if (!isTimeValid(updated.getCheckInTime(), updated.getCheckOutTime()))
        {
            return response.send("Check-out time must be after check-in time", null, HttpStatus.BAD_REQUEST);
        }

        existing.setCheckInTime(updated.getCheckInTime());
        existing.setCheckOutTime(updated.getCheckOutTime());
        if (updated.getStatus() != null)
        {
            existing.setStatus(updated.getStatus());
        }

        Attendance saved = attendanceRepository.save(existing);
        return response.send("Attendance updated successfully", saved, HttpStatus.OK);
    }

    // Trainer deletes attendance of his own member
    public ResponseEntity<CustomResponse> trainerDeleteAttendance(String username, long id)
    {
        Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        if (optTrainer.isEmpty())
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }

        Optional<Attendance> optAttendance = attendanceRepository.findById(id);
        if (optAttendance.isEmpty())
        {
            return response.send("Attendance not found with id: " + id, null, HttpStatus.NOT_FOUND);
        }
        Attendance attendance = optAttendance.get();

        Trainer memberTrainer = attendance.getMember().getTrainer();
        if (memberTrainer == null || memberTrainer.getId() != optTrainer.get().getId())
        {
            return response.send("This member is not assigned to you", null, HttpStatus.FORBIDDEN);
        }

        attendanceRepository.delete(attendance);
        return response.send("Attendance deleted successfully", attendance, HttpStatus.OK);
    }

    // Trainer views attendance of his own members (search / filter / sort)
    public ResponseEntity<CustomResponse> getMyMembersAttendance(String username, String memberName,
                                                                 Long memberId, AttendanceStatus status,
                                                                 LocalDate fromDate, LocalDate toDate,
                                                                 String sortDirection)
    {
        Optional<Trainer> optTrainer = trainerRepository.findByUserUsername(username);
        if (optTrainer.isEmpty())
        {
            return response.send("Trainer not found", null, HttpStatus.NOT_FOUND);
        }
        long trainerId = optTrainer.get().getId();

        Specification<Attendance> spec = Specification
                .where(AttendanceSpecification.belongsToTrainer(trainerId))
                .and(AttendanceSpecification.containsMemberNameAs(memberName))
                .and(AttendanceSpecification.hasMemberId(memberId))
                .and(AttendanceSpecification.hasStatus(status))
                .and(AttendanceSpecification.dateFrom(fromDate))
                .and(AttendanceSpecification.dateTo(toDate))
                .and(AttendanceSpecification.sortByDate(sortDirection));

        List<Attendance> list = attendanceRepository.findAll(spec);
        return response.send("Attendance fetched successfully", list, HttpStatus.OK);
    }
}