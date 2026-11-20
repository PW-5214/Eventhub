package com.eventhub.service;

import com.eventhub.dto.AuthResponse;
import com.eventhub.dto.RegisterRequest;
import com.eventhub.entity.Role;
import com.eventhub.entity.User;
import com.eventhub.exception.BadRequestException;
import com.eventhub.repository.UserRepository;
import com.eventhub.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private UserDetailsService userDetailsService;

    @InjectMocks
    private AuthService authService;

    @Test
    void testRegisterAsAdminBlocked() {
        RegisterRequest request = new RegisterRequest("Admin Wannabe", "fakeadmin@example.com", "pass123", Role.ADMIN);

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                authService.register(request)
        );

        assertTrue(ex.getMessage().contains("ADMIN is not permitted"));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testRegisterAttendeeSuccess() {
        RegisterRequest request = new RegisterRequest("Alice", "alice@example.com", "password123", Role.ATTENDEE);

        when(userRepository.existsByEmail("alice@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(10L);
            return u;
        });

        UserDetails userDetails = new org.springframework.security.core.userdetails.User(
                "alice@example.com", "encodedPassword", Collections.emptyList()
        );
        when(userDetailsService.loadUserByUsername("alice@example.com")).thenReturn(userDetails);
        when(jwtService.generateToken(anyMap(), eq(userDetails))).thenReturn("mock-jwt-token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("alice@example.com", response.getEmail());
        assertEquals(Role.ATTENDEE, response.getRole());
    }
}
