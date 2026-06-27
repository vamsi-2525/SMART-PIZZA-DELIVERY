package com.smartpizza.service;

import com.smartpizza.dto.request.LoginRequest;
import com.smartpizza.dto.request.RegisterRequest;
import com.smartpizza.dto.response.AuthResponse;
import com.smartpizza.entity.User;
import com.smartpizza.exception.BusinessException;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.UserRepository;
import com.smartpizza.security.CustomUserDetailsService;
import com.smartpizza.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authManager;
    private final CustomUserDetailsService userDetailsService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new BusinessException("Email already registered: " + req.getEmail());

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .passwordHash(encoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(User.Role.valueOf(req.getRole().toUpperCase()))
                .build();
        userRepo.save(user);
        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        User user = userRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", 0L));
        return buildAuthResponse(user);
    }

    public AuthResponse refresh(String refreshToken) {
        String email = jwtUtil.extractEmail(refreshToken);
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", 0L));
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        UserDetails ud = userDetailsService.loadUserByUsername(user.getEmail());
        return AuthResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(ud, user.getRole()))
                .refreshToken(jwtUtil.generateRefreshToken(user.getEmail()))
                .role(user.getRole().name())
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId()).name(user.getName()).email(user.getEmail())
                        .phone(user.getPhone()).address(user.getAddress()).build())
                .build();
    }
}
