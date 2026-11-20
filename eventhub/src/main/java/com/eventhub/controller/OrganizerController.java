package com.eventhub.controller;

import com.eventhub.dto.BookingResponse;
import com.eventhub.dto.EventResponse;
import com.eventhub.dto.OrganizerDashboardStats;
import com.eventhub.service.OrganizerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizer")
@PreAuthorize("hasRole('ORGANIZER')")
public class OrganizerController {

    private final OrganizerService organizerService;

    public OrganizerController(OrganizerService organizerService) {
        this.organizerService = organizerService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<OrganizerDashboardStats> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        OrganizerDashboardStats stats = organizerService.getDashboardStats(userDetails.getUsername());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponse>> getMyEvents(@AuthenticationPrincipal UserDetails userDetails) {
        List<EventResponse> events = organizerService.getMyEvents(userDetails.getUsername());
        return ResponseEntity.ok(events);
    }

    @GetMapping("/events/{id}/bookings")
    public ResponseEntity<List<BookingResponse>> getEventBookings(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<BookingResponse> bookings = organizerService.getEventBookings(id, userDetails.getUsername());
        return ResponseEntity.ok(bookings);
    }
}
