package com.eventhub.service;

import com.eventhub.dto.AdminDashboardStats;
import com.eventhub.dto.BookingResponse;
import com.eventhub.dto.EventResponse;
import com.eventhub.dto.UserResponse;
import com.eventhub.entity.BookingStatus;
import com.eventhub.entity.Event;
import com.eventhub.entity.EventStatus;
import com.eventhub.entity.Role;
import com.eventhub.exception.ResourceNotFoundException;
import com.eventhub.repository.BookingRepository;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final EventService eventService;
    private final BookingService bookingService;

    public AdminService(UserRepository userRepository,
                        EventRepository eventRepository,
                        BookingRepository bookingRepository,
                        EventService eventService,
                        BookingService bookingService) {
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.eventService = eventService;
        this.bookingService = bookingService;
    }

    public AdminDashboardStats getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalOrganizers = userRepository.countByRole(Role.ORGANIZER);
        long totalAttendees = userRepository.countByRole(Role.ATTENDEE);
        long totalEvents = eventRepository.count();
        long pendingEvents = eventRepository.countByStatus(EventStatus.PENDING);
        long approvedEvents = eventRepository.countByStatus(EventStatus.APPROVED);
        long totalBookings = bookingRepository.count();

        return new AdminDashboardStats(
                totalUsers,
                totalOrganizers,
                totalAttendees,
                totalEvents,
                pendingEvents,
                approvedEvents,
                totalBookings
        );
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole(),
                        user.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    public List<EventResponse> getPendingEvents() {
        return eventRepository.findByStatusOrderByEventDateAsc(EventStatus.PENDING)
                .stream()
                .map(eventService::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(eventService::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public EventResponse approveEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

        event.setStatus(EventStatus.APPROVED);
        Event updated = eventRepository.save(event);
        return eventService.mapToResponse(updated);
    }

    @Transactional
    public EventResponse rejectEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

        event.setStatus(EventStatus.REJECTED);
        Event updated = eventRepository.save(event);
        return eventService.mapToResponse(updated);
    }

    public List<BookingResponse> getAllBookings() {
        return bookingService.getAllBookings();
    }
}
