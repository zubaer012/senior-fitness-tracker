package com.cap6505.project.service;

import com.cap6505.project.dto.UserProfileRequest;
import com.cap6505.project.dto.UserProfileResponse;
import com.cap6505.project.entity.UserProfile;
import com.cap6505.project.repository.UserProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserProfileService {

    @Autowired
    private UserProfileRepository profileRepository;

    @Autowired
    private AuthService authService;

    public UserProfileResponse saveProfile(Long userId, UserProfileRequest request) {
        UserProfile profile = profileRepository.findByUserId(userId).orElse(new UserProfile());
        profile.setUserId(userId);
        applyRequest(profile, request);
        profile = profileRepository.save(profile);
        authService.markProfileComplete(userId);
        return toResponse(profile);
    }

    public UserProfileResponse getProfile(Long userId) {
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
        return toResponse(profile);
    }

    public UserProfileResponse updateProfile(Long userId, UserProfileRequest request) {
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
        applyRequest(profile, request);
        return toResponse(profileRepository.save(profile));
    }

    private void applyRequest(UserProfile profile, UserProfileRequest req) {
        if (req.getFirstName() != null) profile.setFirstName(req.getFirstName());
        if (req.getLastName() != null) profile.setLastName(req.getLastName());
        if (req.getAge() != null) profile.setAge(req.getAge());
        if (req.getGender() != null) profile.setGender(req.getGender());
        if (req.getFitnessLevel() != null) profile.setFitnessLevel(req.getFitnessLevel());
        if (req.getGoals() != null) profile.setGoals(req.getGoals());
        if (req.getHealthConditions() != null) profile.setHealthConditions(req.getHealthConditions());
        if (req.getDailyGoalMinutes() != null) profile.setDailyGoalMinutes(req.getDailyGoalMinutes());
        if (req.getProgramExerciseIds() != null) profile.setProgramExerciseIds(req.getProgramExerciseIds());
        if (req.getPrescribedBy() != null) profile.setPrescribedBy(req.getPrescribedBy());
        if (req.getProgramType() != null) profile.setProgramType(req.getProgramType());
        if (req.getMemberSince() != null) profile.setMemberSince(req.getMemberSince());
        if (req.getMedicalStatus() != null) profile.setMedicalStatus(req.getMedicalStatus());
    }

    public UserProfileResponse updateMedicalStatus(Long userId, String status) {
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
        profile.setMedicalStatus(status);
        return toResponse(profileRepository.save(profile));
    }

    private UserProfileResponse toResponse(UserProfile p) {
        UserProfileResponse r = new UserProfileResponse();
        r.setUserId(String.valueOf(p.getUserId()));
        r.setFirstName(p.getFirstName());
        r.setLastName(p.getLastName());
        r.setAge(p.getAge());
        r.setGender(p.getGender());
        r.setFitnessLevel(p.getFitnessLevel());
        r.setGoals(p.getGoals());
        r.setHealthConditions(p.getHealthConditions());
        r.setDailyGoalMinutes(p.getDailyGoalMinutes());
        r.setProgramExerciseIds(p.getProgramExerciseIds());
        r.setPrescribedBy(p.getPrescribedBy());
        r.setProgramType(p.getProgramType());
        r.setMemberSince(p.getMemberSince());
        r.setMedicalStatus(p.getMedicalStatus());
        return r;
    }
}
