package com.sunita.repositories;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.sunita.entities.Attendance;

public interface AttendanceRepository extends JpaRepository<Attendance, Long>,
                                              JpaSpecificationExecutor<Attendance>
{
    // ---------- Member / Admin ----------
    List<Attendance> findByMemberId(long memberId);

    List<Attendance> findByMemberIdOrderByAttendanceDateDesc(long memberId);

    Optional<Attendance> findByMemberIdAndAttendanceDate(long memberId, LocalDate attendanceDate);

    boolean existsByMemberIdAndAttendanceDate(long memberId, LocalDate attendanceDate);

    // ---------- Trainer ----------
    List<Attendance> findByMemberTrainerId(long trainerId);

    List<Attendance> findByMemberTrainerIdAndAttendanceDate(long trainerId, LocalDate attendanceDate);
    
    boolean existsByMemberId(long memberId);
}