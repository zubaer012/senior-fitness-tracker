package com.cap6505.project.dto;

import java.util.List;

public class ExerciseCompletionResponse {
    private Long id;
    private String userId;
    private String exerciseId;
    private String completedAt;
    private Integer durationMinutes;
    private List<SetResponse> sets;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getExerciseId() { return exerciseId; }
    public void setExerciseId(String exerciseId) { this.exerciseId = exerciseId; }
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public List<SetResponse> getSets() { return sets; }
    public void setSets(List<SetResponse> sets) { this.sets = sets; }

    public static class SetResponse {
        private Long id;
        private Integer setNumber;
        private Integer reps;
        private Double weight;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Integer getSetNumber() { return setNumber; }
        public void setSetNumber(Integer setNumber) { this.setNumber = setNumber; }
        public Integer getReps() { return reps; }
        public void setReps(Integer reps) { this.reps = reps; }
        public Double getWeight() { return weight; }
        public void setWeight(Double weight) { this.weight = weight; }
    }
}
