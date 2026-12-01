package com.eventhub.service;

import com.eventhub.dto.BookingRequest;
import com.eventhub.dto.BookingResponse;
import com.eventhub.entity.*;
import com.eventhub.exception.BadRequestException;
import com.eventhub.exception.ResourceNotFoundException;
import com.eventhub.exception.UnauthorizedException;
import com.eventhub.repository.BookingRepository;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository,
                          EventRepository eventRepository,
                          UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse bookTicket(BookingRequest request, String attendeeEmail) {
        User attendee = userRepository.findByEmail(attendeeEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + attendeeEmail));

        // Rule 1: Only attendees can book tickets
        if (attendee.getRole() != Role.ATTENDEE && attendee.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only attendees can book tickets");
        }

        // Rule 3: Quantity must be at least 1
        if (request.getQuantity() == null || request.getQuantity() < 1) {
            throw new BadRequestException("Ticket quantity must be at least 1");
        }

        // Rule 6: Pessimistic write lock prevents race conditions and ticket overselling
        Event event = eventRepository.findByIdWithLock(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + request.getEventId()));

        // Rule 2: Cannot book pending or rejected events
        if (event.getStatus() != EventStatus.APPROVED) {
            throw new BadRequestException("Tickets can only be booked for approved events");
        }

        // Rule 4: Cannot book more tickets than available
        if (request.getQuantity() > event.getAvailableTickets()) {
            throw new BadRequestException("Not enough tickets available. Remaining tickets: " + event.getAvailableTickets());
        }

        // Rule 5: Calculate total amount securely on backend
        BigDecimal totalAmount = event.getTicketPrice().multiply(BigDecimal.valueOf(request.getQuantity()));

        // Rule 7: Reduce available tickets
        event.setAvailableTickets(event.getAvailableTickets() - request.getQuantity());
        eventRepository.save(event);

        // Generate unique booking reference
        String reference = "BK-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Booking booking = new Booking();
        booking.setBookingReference(reference);
        booking.setAttendee(attendee);
        booking.setEvent(event);
        booking.setQuantity(request.getQuantity());
        booking.setTotalAmount(totalAmount);
        booking.setStatus(BookingStatus.CONFIRMED);

        Booking savedBooking = bookingRepository.save(booking);
        return mapToResponse(savedBooking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String attendeeEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

        User user = userRepository.findByEmail(attendeeEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + attendeeEmail));

        // Rule 10: Users can only cancel their own bookings (admins can cancel any)
        boolean isOwner = booking.getAttendee().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to cancel this booking");
        }

        // Rule 9: Prevent cancelling multiple times
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking has already been cancelled");
        }

        // Rule 8: Restore ticket capacity with locking
        Event event = eventRepository.findByIdWithLock(booking.getEvent().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + booking.getEvent().getId()));

        event.setAvailableTickets(Math.min(event.getCapacity(), event.getAvailableTickets() + booking.getQuantity()));
        eventRepository.save(event);

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updated = bookingRepository.save(booking);

        return mapToResponse(updated);
    }

    public List<BookingResponse> getMyBookings(String attendeeEmail) {
        User user = userRepository.findByEmail(attendeeEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + attendeeEmail));

        return bookingRepository.findByAttendeeIdOrderByBookingDateDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        boolean isAttendee = booking.getAttendee().getId().equals(user.getId());
        boolean isOrganizer = booking.getEvent().getOrganizer().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;

        if (!isAttendee && !isOrganizer && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to view this booking");
        }

        return mapToResponse(booking);
    }

    public List<BookingResponse> getBookingsByEvent(Long eventId, String organizerEmail) {
        User organizer = userRepository.findByEmail(organizerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + organizerEmail));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getOrganizer().getId().equals(organizer.getId()) && organizer.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("You are not authorized to view bookings for this event");
        }

        return bookingRepository.findByEventIdOrderByBookingDateDesc(eventId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllByOrderByBookingDateDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse verifyTicket(String bookingReference, String userEmail) {
        if (bookingReference == null || bookingReference.trim().isEmpty()) {
            throw new BadRequestException("Booking reference is required");
        }

        Booking booking = bookingRepository.findByBookingReference(bookingReference.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with reference: " + bookingReference.trim()));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        boolean isOrganizer = booking.getEvent().getOrganizer().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        if (!isOrganizer && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to verify tickets for this event");
        }

        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse checkInTicket(String bookingReference, String userEmail) {
        if (bookingReference == null || bookingReference.trim().isEmpty()) {
            throw new BadRequestException("Booking reference is required");
        }

        Booking booking = bookingRepository.findByBookingReference(bookingReference.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with reference: " + bookingReference.trim()));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        boolean isOrganizer = booking.getEvent().getOrganizer().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        if (!isOrganizer && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to check in tickets for this event");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot check in a cancelled ticket");
        }

        if (Boolean.TRUE.equals(booking.getCheckedIn())) {
            throw new BadRequestException("Ticket has already been checked in");
        }

        booking.setCheckedIn(true);
        booking.setCheckedInAt(LocalDateTime.now());
        Booking updated = bookingRepository.save(booking);
        return mapToResponse(updated);
    }

    public BookingResponse mapToResponse(Booking booking) {
        BookingResponse response = new BookingResponse();
        response.setId(booking.getId());
        response.setBookingReference(booking.getBookingReference());
        if (booking.getEvent() != null) {
            response.setEventId(booking.getEvent().getId());
            response.setEventTitle(booking.getEvent().getTitle());
            response.setEventLocation(booking.getEvent().getLocation());
            response.setEventDate(booking.getEvent().getEventDate());
            response.setTicketPrice(booking.getEvent().getTicketPrice());
        }
        if (booking.getAttendee() != null) {
            response.setAttendeeId(booking.getAttendee().getId());
            response.setAttendeeName(booking.getAttendee().getName());
            response.setAttendeeEmail(booking.getAttendee().getEmail());
        }
        response.setQuantity(booking.getQuantity());
        response.setTotalAmount(booking.getTotalAmount());
        response.setBookingDate(booking.getBookingDate());
        response.setStatus(booking.getStatus());
        response.setCheckedIn(Boolean.TRUE.equals(booking.getCheckedIn()));
        response.setCheckedInAt(booking.getCheckedInAt());
        return response;
    }
}
