package com.sunita.controllers;

import java.security.Principal;
import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sunita.entities.Attendance;
import com.sunita.enums.AttendanceStatus;
import com.sunita.response_wrapper.CustomResponse;
import com.sunita.services.AttendanceService;

@RestController
@RequestMapping("/api/v1")
public class AttendanceController
{
    @Autowired
    AttendanceService attendanceService;

    // ---------- ADMIN : CRUD ----------
    @GetMapping("/admin/attendance/{id}")
    public ResponseEntity<CustomResponse> getAttendanceById(@PathVariable long id)
    {
        return attendanceService.getAttendanceById(id);
    }

    @GetMapping("/admin/attendance/member/{memberId}")
    public ResponseEntity<CustomResponse> getMemberAttendance(@PathVariable long memberId)
    {
        return attendanceService.getMemberAttendance(memberId);
    }

    @PostMapping("/admin/attendance")
    public ResponseEntity<CustomResponse> addAttendance(@RequestBody Attendance attendance)
    {
        return attendanceService.addAttendance(attendance);
    }

    @PutMapping("/admin/attendance/{id}")
    public ResponseEntity<CustomResponse> updateAttendance(@PathVariable long id,
                                                           @RequestBody Attendance attendance)
    {
        return attendanceService.updateAttendance(id, attendance);
    }

    @DeleteMapping("/admin/attendance/{id}")
    public ResponseEntity<CustomResponse> deleteAttendance(@PathVariable long id)
    {
        return attendanceService.deleteAttendance(id);
    }

    // ---------- MEMBER : VIEW ONLY ----------
    @GetMapping("/member/my-attendance")
    public ResponseEntity<CustomResponse> getMyAttendance(
            @RequestParam(required = false) AttendanceStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String sortDirection,
            Principal principal)
    {
        return attendanceService.getMyAttendance(principal.getName(), status, fromDate, toDate, sortDirection);
    }
    
    // ---------- TRAINER ----------
    @PostMapping("/trainer/attendance")
    public ResponseEntity<CustomResponse> trainerMarkAttendance(@RequestBody Attendance attendance,
                                                                Principal principal)
    {
        return attendanceService.trainerMarkAttendance(principal.getName(), attendance);
    }

    @PutMapping("/trainer/attendance/{id}")
    public ResponseEntity<CustomResponse> trainerUpdateAttendance(@PathVariable long id,
                                                                  @RequestBody Attendance attendance,
                                                                  Principal principal)
    {
        return attendanceService.trainerUpdateAttendance(principal.getName(), id, attendance);
    }

    @GetMapping("/trainer/attendance/{id}")
    public ResponseEntity<CustomResponse> trainerGetAttendanceById(@PathVariable long id, Principal principal)
    {
        return attendanceService.trainerGetAttendanceById(principal.getName(), id);
    }

    @DeleteMapping("/trainer/attendance/{id}")
    public ResponseEntity<CustomResponse> trainerDeleteAttendance(@PathVariable long id, Principal principal)
    {
        return attendanceService.trainerDeleteAttendance(principal.getName(), id);
    }

    @GetMapping("/trainer/attendance")
    public ResponseEntity<CustomResponse> getMyMembersAttendance(
            @RequestParam(required = false) String memberName,
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) AttendanceStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String sortDirection,
            Principal principal)
    {
        return attendanceService.getMyMembersAttendance(principal.getName(), memberName, memberId,
                                                        status, fromDate, toDate, sortDirection);
    }
    
    // ---------- ADMIN : SEARCH / FILTER / SORT ----------
    @GetMapping("/admin/attendance")
    public ResponseEntity<CustomResponse> searchAttendance(
            @RequestParam(required = false) String memberName,
            @RequestParam(required = false) AttendanceStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String sortDirection)
    {
        return attendanceService.searchAttendance(memberName, status, fromDate, toDate, sortDirection);
    }
}