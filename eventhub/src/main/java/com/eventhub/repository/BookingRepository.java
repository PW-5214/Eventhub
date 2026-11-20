package com.eventhub.repository;

import com.eventhub.entity.Booking;
import com.eventhub.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByAttendeeIdOrderByBookingDateDesc(Long attendeeId);

    List<Booking> findByEventOrganizerIdOrderByBookingDateDesc(Long organizerId);

    List<Booking> findByEventIdOrderByBookingDateDesc(Long eventId);

    List<Booking> findAllByOrderByBookingDateDesc();

    Optional<Booking> findByIdAndAttendeeId(Long id, Long attendeeId);

    Optional<Booking> findByBookingReference(String bookingReference);

    long countByStatus(BookingStatus status);

    long countByEventOrganizerId(Long organizerId);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.event.organizer.id = :organizerId AND b.status = 'CONFIRMED'")
    BigDecimal calculateTotalRevenueByOrganizerId(@Param("organizerId") Long organizerId);
}
