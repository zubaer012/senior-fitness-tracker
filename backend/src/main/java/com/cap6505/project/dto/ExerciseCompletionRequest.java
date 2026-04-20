package com.cap6505.project.dto;

public class ExerciseCompletionRequest {
    private String userId;
    private String exerciseId;
    private Integer durationMinutes;
    private String completedAt; // ISO 8601, optional — defaults to now

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getExerciseId() { return exerciseId; }
    public void setExerciseId(String exerciseId) { this.exerciseId = exerciseId; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
}
