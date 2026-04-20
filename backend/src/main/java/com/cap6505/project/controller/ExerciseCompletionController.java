package com.cap6505.project.controller;

import com.cap6505.project.dto.ExerciseCompletionRequest;
import com.cap6505.project.dto.ExerciseCompletionResponse;
import com.cap6505.project.service.ExerciseCompletionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/completions")
public class ExerciseCompletionController {

    @Autowired
    private ExerciseCompletionService service;

    @PostMapping
    public ResponseEntity<ExerciseCompletionResponse> addCompletion(@RequestBody ExerciseCompletionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addCompletion(request));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<ExerciseCompletionResponse>> getCompletions(@PathVariable String userId) {
        return ResponseEntity.ok(service.getCompletions(userId));
    }

    @DeleteMapping("/{userId}/{exerciseId}/today")
    public ResponseEntity<Void> removeTodayCompletion(@PathVariable String userId,
                                                      @PathVariable String exerciseId) {
        service.removeTodayCompletion(userId, exerciseId);
        return ResponseEntity.noContent().build();
    }
}
