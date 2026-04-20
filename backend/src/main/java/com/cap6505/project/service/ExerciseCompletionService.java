package com.cap6505.project.service;

import com.cap6505.project.dto.ExerciseCompletionRequest;
import com.cap6505.project.dto.ExerciseCompletionResponse;
import com.cap6505.project.entity.ExerciseCompletion;
import com.cap6505.project.repository.ExerciseCompletionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cap6505.project.entity.ExerciseSet;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExerciseCompletionService {

    @Autowired
    private ExerciseCompletionRepository repository;

    public ExerciseCompletionResponse addCompletion(ExerciseCompletionRequest request) {
        ExerciseCompletion completion = new ExerciseCompletion();
        completion.setUserId(request.getUserId());
        completion.setExerciseId(request.getExerciseId());
        completion.setDurationMinutes(request.getDurationMinutes());
        if (request.getCompletedAt() != null && !request.getCompletedAt().isEmpty()) {
            completion.setCompletedAt(LocalDateTime.parse(request.getCompletedAt(), DateTimeFormatter.ISO_DATE_TIME));
        }
        if (request.getSets() != null) {
            for (ExerciseCompletionRequest.SetRequest sr : request.getSets()) {
                com.cap6505.project.entity.ExerciseSet set = new com.cap6505.project.entity.ExerciseSet();
                set.setCompletion(completion);
                set.setSetNumber(sr.getSetNumber());
                set.setReps(sr.getReps());
                set.setWeight(sr.getWeight());
                completion.getSets().add(set);
            }
        }
        return toResponse(repository.save(completion));
    }

    public List<ExerciseCompletionResponse> getCompletions(String userId) {
        return repository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public void removeTodayCompletion(String userId, String exerciseId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();
        repository.findTodayByUserAndExercise(userId, exerciseId, start, end)
                .forEach(repository::delete);
    }

    private ExerciseCompletionResponse toResponse(ExerciseCompletion c) {
        ExerciseCompletionResponse response = new ExerciseCompletionResponse();
        response.setId(c.getId());
        response.setUserId(c.getUserId());
        response.setExerciseId(c.getExerciseId());
        response.setCompletedAt(c.getCompletedAt().toString());
        response.setDurationMinutes(c.getDurationMinutes());
        response.setSets(c.getSets().stream().map(this::toSetResponse).collect(Collectors.toList()));
        return response;
    }

    private ExerciseCompletionResponse.SetResponse toSetResponse(ExerciseSet s) {
        ExerciseCompletionResponse.SetResponse r = new ExerciseCompletionResponse.SetResponse();
        r.setId(s.getId());
        r.setSetNumber(s.getSetNumber());
        r.setReps(s.getReps());
        r.setWeight(s.getWeight());
        return r;
    }
}
