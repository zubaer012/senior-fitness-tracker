package com.cap6505.project.controller;

import com.cap6505.project.dto.UserProfileRequest;
import com.cap6505.project.dto.UserProfileResponse;
import com.cap6505.project.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class UserProfileController {

    @Autowired
    private UserProfileService profileService;

    @PostMapping
    public ResponseEntity<UserProfileResponse> saveProfile(@RequestBody UserProfileRequest request,
                                                           Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(profileService.saveProfile(userId, request));
    }

    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(profileService.getProfile(userId));
    }

    @PutMapping
    public ResponseEntity<UserProfileResponse> updateProfile(@RequestBody UserProfileRequest request,
                                                             Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(profileService.updateProfile(userId, request));
    }

    @PatchMapping("/medical-status")
    public ResponseEntity<UserProfileResponse> updateMedicalStatus(@RequestBody Map<String, String> body,
                                                                    Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(profileService.updateMedicalStatus(userId, body.get("medicalStatus")));
    }
}
