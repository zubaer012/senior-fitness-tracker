package com.cap6505.project.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long userId;

    private String firstName;
    private String lastName;
    private Integer age;
    private String gender;
    private String fitnessLevel;
    private Integer dailyGoalMinutes;
    private String prescribedBy;
    private String programType;
    private String memberSince;
    private String medicalStatus;

    @ElementCollection
    @CollectionTable(name = "user_profile_goals", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "goal")
    private List<String> goals = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "user_profile_health_conditions", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "condition")
    private List<String> healthConditions = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "user_profile_exercise_ids", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "exercise_id")
    private List<String> programExerciseIds = new ArrayList<>();

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getFitnessLevel() { return fitnessLevel; }
    public void setFitnessLevel(String fitnessLevel) { this.fitnessLevel = fitnessLevel; }
    public Integer getDailyGoalMinutes() { return dailyGoalMinutes; }
    public void setDailyGoalMinutes(Integer dailyGoalMinutes) { this.dailyGoalMinutes = dailyGoalMinutes; }
    public String getPrescribedBy() { return prescribedBy; }
    public void setPrescribedBy(String prescribedBy) { this.prescribedBy = prescribedBy; }
    public String getProgramType() { return programType; }
    public void setProgramType(String programType) { this.programType = programType; }
    public String getMemberSince() { return memberSince; }
    public void setMemberSince(String memberSince) { this.memberSince = memberSince; }
    public List<String> getGoals() { return goals; }
    public void setGoals(List<String> goals) { this.goals = goals; }
    public List<String> getHealthConditions() { return healthConditions; }
    public void setHealthConditions(List<String> healthConditions) { this.healthConditions = healthConditions; }
    public List<String> getProgramExerciseIds() { return programExerciseIds; }
    public void setProgramExerciseIds(List<String> programExerciseIds) { this.programExerciseIds = programExerciseIds; }
    public String getMedicalStatus() { return medicalStatus; }
    public void setMedicalStatus(String medicalStatus) { this.medicalStatus = medicalStatus; }
}
