package com.eventhub.service;

import com.eventhub.dto.BookingRequest;
import com.eventhub.dto.BookingResponse;
import com.eventhub.entity.*;
import com.eventhub.exception.BadRequestException;
import com.eventhub.exception.UnauthorizedException;
import com.eventhub.repository.BookingRepository;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private BookingService bookingService;

    private User attendee;
    private User organizer;
    private Event approvedEvent;

    @BeforeEach
    void setUp() {
        attendee = new User();
        attendee.setId(1L);
        attendee.setName("John Attendee");
        attendee.setEmail("john@example.com");
        attendee.setRole(Role.ATTENDEE);

        organizer = new User();
        organizer.setId(2L);
        organizer.setName("Jane Organizer");
        organizer.setEmail("jane@example.com");
        organizer.setRole(Role.ORGANIZER);

        approvedEvent = new Event();
        approvedEvent.setId(10L);
        approvedEvent.setTitle("Tech Conference 2026");
        approvedEvent.setDescription("Annual tech event");
        approvedEvent.setLocation("Convention Center");
        approvedEvent.setEventDate(LocalDateTime.now().plusDays(10));
        approvedEvent.setTicketPrice(new BigDecimal("100.00"));
        approvedEvent.setCapacity(50);
        approvedEvent.setAvailableTickets(50);
        approvedEvent.setStatus(EventStatus.APPROVED);
        approvedEvent.setOrganizer(organizer);
    }

    @Test
    void testBookTicketSuccess() {
        BookingRequest request = new BookingRequest(10L, 2);

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(attendee));
        when(eventRepository.findByIdWithLock(10L)).thenReturn(Optional.of(approvedEvent));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking b = invocation.getArgument(0);
            b.setId(100L);
            return b;
        });

        BookingResponse response = bookingService.bookTicket(request, "john@example.com");

        assertNotNull(response);
        assertEquals(2, response.getQuantity());
        assertEquals(new BigDecimal("200.00"), response.getTotalAmount());
        assertEquals(BookingStatus.CONFIRMED, response.getStatus());
        assertEquals(48, approvedEvent.getAvailableTickets());
        verify(eventRepository).save(approvedEvent);
        verify(bookingRepository).save(any(Booking.class));
    }

    @Test
    void testBookTicketExceedsCapacityThrowsException() {
        BookingRequest request = new BookingRequest(10L, 55);

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(attendee));
        when(eventRepository.findByIdWithLock(10L)).thenReturn(Optional.of(approvedEvent));

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                bookingService.bookTicket(request, "john@example.com")
        );

        assertTrue(ex.getMessage().contains("Not enough tickets available"));
        verify(bookingRepository, never()).save(any(Booking.class));
    }

    @Test
    void testBookTicketForPendingEventThrowsException() {
        approvedEvent.setStatus(EventStatus.PENDING);
        BookingRequest request = new BookingRequest(10L, 1);

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(attendee));
        when(eventRepository.findByIdWithLock(10L)).thenReturn(Optional.of(approvedEvent));

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                bookingService.bookTicket(request, "john@example.com")
        );

        assertTrue(ex.getMessage().contains("approved events"));
        verify(bookingRepository, never()).save(any(Booking.class));
    }

    @Test
    void testBookTicketByOrganizerThrowsException() {
        BookingRequest request = new BookingRequest(10L, 1);

        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(organizer));

        UnauthorizedException ex = assertThrows(UnauthorizedException.class, () ->
                bookingService.bookTicket(request, "jane@example.com")
        );

        assertTrue(ex.getMessage().contains("Only attendees can book"));
    }

    @Test
    void testCancelBookingRestoresCapacity() {
        Booking booking = new Booking();
        booking.setId(100L);
        booking.setBookingReference("BK-TEST-1");
        booking.setAttendee(attendee);
        booking.setEvent(approvedEvent);
        booking.setQuantity(3);
        booking.setTotalAmount(new BigDecimal("300.00"));
        booking.setStatus(BookingStatus.CONFIRMED);

        approvedEvent.setAvailableTickets(47); // 3 tickets booked previously

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(attendee));
        when(eventRepository.findByIdWithLock(10L)).thenReturn(Optional.of(approvedEvent));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response = bookingService.cancelBooking(100L, "john@example.com");

        assertEquals(BookingStatus.CANCELLED, response.getStatus());
        assertEquals(50, approvedEvent.getAvailableTickets()); // restored to 50
        verify(eventRepository).save(approvedEvent);
    }

    @Test
    void testCancelAlreadyCancelledBookingThrowsException() {
        Booking booking = new Booking();
        booking.setId(100L);
        booking.setAttendee(attendee);
        booking.setEvent(approvedEvent);
        booking.setStatus(BookingStatus.CANCELLED);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(attendee));

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                bookingService.cancelBooking(100L, "john@example.com")
        );

        assertTrue(ex.getMessage().contains("already been cancelled"));
    }

    @Test
    void testVerifyAndCheckInTicketSuccess() {
        Booking booking = new Booking();
        booking.setId(101L);
        booking.setBookingReference("BK-VERIFY-1");
        booking.setAttendee(attendee);
        booking.setEvent(approvedEvent);
        booking.setQuantity(2);
        booking.setTotalAmount(new BigDecimal("200.00"));
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCheckedIn(false);

        when(bookingRepository.findByBookingReference("BK-VERIFY-1")).thenReturn(Optional.of(booking));
        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(organizer));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse verified = bookingService.verifyTicket("BK-VERIFY-1", "jane@example.com");
        assertFalse(verified.isCheckedIn());
        assertEquals(BookingStatus.CONFIRMED, verified.getStatus());

        BookingResponse checkedIn = bookingService.checkInTicket("BK-VERIFY-1", "jane@example.com");
        assertTrue(checkedIn.isCheckedIn());
        assertNotNull(checkedIn.getCheckedInAt());
    }

    @Test
    void testCheckInCancelledTicketThrowsException() {
        Booking booking = new Booking();
        booking.setId(102L);
        booking.setBookingReference("BK-CANCELLED-1");
        booking.setAttendee(attendee);
        booking.setEvent(approvedEvent);
        booking.setStatus(BookingStatus.CANCELLED);

        when(bookingRepository.findByBookingReference("BK-CANCELLED-1")).thenReturn(Optional.of(booking));
        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(organizer));

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                bookingService.checkInTicket("BK-CANCELLED-1", "jane@example.com")
        );

        assertTrue(ex.getMessage().contains("cancelled"));
    }
}
