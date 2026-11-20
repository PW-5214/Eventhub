package com.eventhub.controller;

import com.eventhub.dto.AdminDashboardStats;
import com.eventhub.dto.BookingResponse;
import com.eventhub.dto.EventResponse;
import com.eventhub.dto.UserResponse;
import com.eventhub.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardStats> getDashboard() {
        AdminDashboardStats stats = adminService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getUsers() {
        List<UserResponse> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/events/pending")
    public ResponseEntity<List<EventResponse>> getPendingEvents() {
        List<EventResponse> events = adminService.getPendingEvents();
        return ResponseEntity.ok(events);
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponse>> getAllEvents() {
        List<EventResponse> events = adminService.getAllEvents();
        return ResponseEntity.ok(events);
    }

    @PutMapping("/events/{id}/approve")
    public ResponseEntity<EventResponse> approveEvent(@PathVariable Long id) {
        EventResponse approved = adminService.approveEvent(id);
        return ResponseEntity.ok(approved);
    }

    @PutMapping("/events/{id}/reject")
    public ResponseEntity<EventResponse> rejectEvent(@PathVariable Long id) {
        EventResponse rejected = adminService.rejectEvent(id);
        return ResponseEntity.ok(rejected);
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        List<BookingResponse> bookings = adminService.getAllBookings();
        return ResponseEntity.ok(bookings);
    }
}
