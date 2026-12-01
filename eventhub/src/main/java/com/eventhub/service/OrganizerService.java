package com.eventhub.service;

import com.eventhub.dto.BookingResponse;
import com.eventhub.dto.EventResponse;
import com.eventhub.dto.OrganizerDashboardStats;
import com.eventhub.entity.EventStatus;
import com.eventhub.entity.User;
import com.eventhub.exception.ResourceNotFoundException;
import com.eventhub.repository.BookingRepository;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrganizerService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final EventService eventService;
    private final BookingService bookingService;

    public OrganizerService(UserRepository userRepository,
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

    public OrganizerDashboardStats getDashboardStats(String organizerEmail) {
        User organizer = userRepository.findByEmail(organizerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + organizerEmail));

        long totalEvents = eventRepository.countByOrganizerId(organizer.getId());
        long pendingEvents = eventRepository.countByOrganizerIdAndStatus(organizer.getId(), EventStatus.PENDING);
        long approvedEvents = eventRepository.countByOrganizerIdAndStatus(organizer.getId(), EventStatus.APPROVED);
        long totalBookings = bookingRepository.countByEventOrganizerId(organizer.getId());
        BigDecimal totalRevenue = bookingRepository.calculateTotalRevenueByOrganizerId(organizer.getId());

        return new OrganizerDashboardStats(
                totalEvents,
                pendingEvents,
                approvedEvents,
                totalBookings,
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO
        );
    }

    public List<EventResponse> getMyEvents(String organizerEmail) {
        return eventService.getOrganizerEvents(organizerEmail);
    }

    public List<BookingResponse> getEventBookings(Long eventId, String organizerEmail) {
        return bookingService.getBookingsByEvent(eventId, organizerEmail);
    }
}
