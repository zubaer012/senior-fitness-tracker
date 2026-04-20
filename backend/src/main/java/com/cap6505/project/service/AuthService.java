package com.cap6505.project.service;

import com.cap6505.project.dto.AuthResponse;
import com.cap6505.project.dto.LoginRequest;
import com.cap6505.project.dto.SignupRequest;
import com.cap6505.project.entity.User;
import com.cap6505.project.repository.UserRepository;
import com.cap6505.project.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with that email already exists.");
        }
        User user = new User();
        user.setEmail(request.getEmail().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user = userRepository.save(user);
        return buildResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect email or password."));
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect email or password.");
        }
        return buildResponse(user);
    }

    public void markProfileComplete(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        user.setProfileComplete(true);
        userRepository.save(user);
    }

    private AuthResponse buildResponse(User user) {
        AuthResponse response = new AuthResponse();
        response.setUserId(String.valueOf(user.getId()));
        response.setEmail(user.getEmail());
        response.setToken(jwtUtil.generateToken(user.getId(), user.getEmail()));
        response.setProfileComplete(user.isProfileComplete());
        response.setCreatedAt(user.getCreatedAt().toString());
        return response;
    }
}
