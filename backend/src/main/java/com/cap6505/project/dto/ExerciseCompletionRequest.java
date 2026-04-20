package com.cap6505.project.dto;

import java.util.List;

public class ExerciseCompletionRequest {
    private String userId;
    private String exerciseId;
    private Integer durationMinutes;
    private String completedAt; // ISO 8601, optional — defaults to now
    private List<SetRequest> sets;

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getExerciseId() { return exerciseId; }
    public void setExerciseId(String exerciseId) { this.exerciseId = exerciseId; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    public List<SetRequest> getSets() { return sets; }
    public void setSets(List<SetRequest> sets) { this.sets = sets; }

    public static class SetRequest {
        private Integer setNumber;
        private Integer reps;
        private Double weight;

        public Integer getSetNumber() { return setNumber; }
        public void setSetNumber(Integer setNumber) { this.setNumber = setNumber; }
        public Integer getReps() { return reps; }
        public void setReps(Integer reps) { this.reps = reps; }
        public Double getWeight() { return weight; }
        public void setWeight(Double weight) { this.weight = weight; }
    }
}
