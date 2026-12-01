package com.eventhub.service;

import com.eventhub.dto.EventRequest;
import com.eventhub.dto.EventResponse;
import com.eventhub.entity.Event;
import com.eventhub.entity.EventStatus;
import com.eventhub.entity.Role;
import com.eventhub.entity.User;
import com.eventhub.exception.BadRequestException;
import com.eventhub.exception.ResourceNotFoundException;
import com.eventhub.exception.UnauthorizedException;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public EventService(EventRepository eventRepository, UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    public List<EventResponse> getApprovedEvents(String title, String location) {
        String titleFilter = (title != null && !title.trim().isEmpty()) ? title.trim() : null;
        String locationFilter = (location != null && !location.trim().isEmpty()) ? location.trim() : null;

        List<Event> events;
        if (titleFilter == null && locationFilter == null) {
            events = eventRepository.findByStatusOrderByEventDateAsc(EventStatus.APPROVED);
        } else {
            events = eventRepository.searchApprovedEvents(titleFilter, locationFilter);
        }

        return events.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public EventResponse getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));
        return mapToResponse(event);
    }

    @Transactional
    public EventResponse createEvent(EventRequest request, String organizerEmail) {
        User organizer = userRepository.findByEmail(organizerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + organizerEmail));

        Event event = new Event();
        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription().trim());
        event.setLocation(request.getLocation().trim());
        event.setEventDate(request.getEventDate());
        event.setTicketPrice(request.getTicketPrice());
        event.setCapacity(request.getCapacity());
        event.setAvailableTickets(request.getCapacity());
        event.setOrganizer(organizer);

        // Admins can create pre-approved events; Organizers submit as PENDING
        if (organizer.getRole() == Role.ADMIN) {
            event.setStatus(EventStatus.APPROVED);
        } else {
            event.setStatus(EventStatus.PENDING);
        }

        Event savedEvent = eventRepository.save(event);
        return mapToResponse(savedEvent);
    }

    @Transactional
    public EventResponse updateEvent(Long id, EventRequest request, String userEmail) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // Ownership or admin check
        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isOwner = event.getOrganizer().getId().equals(user.getId());
        if (!isAdmin && !isOwner) {
            throw new UnauthorizedException("You are not authorized to edit this event");
        }

        // Adjust capacity & available tickets
        int soldTickets = event.getCapacity() - event.getAvailableTickets();
        if (request.getCapacity() < soldTickets) {
            throw new BadRequestException("Capacity cannot be reduced below tickets already booked (" + soldTickets + ")");
        }
        int newAvailable = request.getCapacity() - soldTickets;

        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription().trim());
        event.setLocation(request.getLocation().trim());
        event.setEventDate(request.getEventDate());
        event.setTicketPrice(request.getTicketPrice());
        event.setCapacity(request.getCapacity());
        event.setAvailableTickets(newAvailable);

        // If organizer modifies an event, it resets to PENDING for admin review (unless updated by admin)
        if (!isAdmin) {
            event.setStatus(EventStatus.PENDING);
        }

        Event updatedEvent = eventRepository.save(event);
        return mapToResponse(updatedEvent);
    }

    @Transactional
    public void deleteEvent(Long id, String userEmail) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isOwner = event.getOrganizer().getId().equals(user.getId());

        if (!isAdmin && !isOwner) {
            throw new UnauthorizedException("You are not authorized to delete this event");
        }

        // Organizers can delete only pending or rejected events
        if (!isAdmin && event.getStatus() == EventStatus.APPROVED) {
            throw new BadRequestException("Organizers cannot delete approved events. Please contact the administrator.");
        }

        eventRepository.delete(event);
    }

    public List<EventResponse> getOrganizerEvents(String organizerEmail) {
        User organizer = userRepository.findByEmail(organizerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + organizerEmail));

        return eventRepository.findByOrganizerIdOrderByCreatedAtDesc(organizer.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public EventResponse mapToResponse(Event event) {
        EventResponse response = new EventResponse();
        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setLocation(event.getLocation());
        response.setEventDate(event.getEventDate());
        response.setTicketPrice(event.getTicketPrice());
        response.setCapacity(event.getCapacity());
        response.setAvailableTickets(event.getAvailableTickets());
        response.setStatus(event.getStatus());
        if (event.getOrganizer() != null) {
            response.setOrganizerId(event.getOrganizer().getId());
            response.setOrganizerName(event.getOrganizer().getName());
            response.setOrganizerEmail(event.getOrganizer().getEmail());
        }
        response.setCreatedAt(event.getCreatedAt());
        return response;
    }
}
