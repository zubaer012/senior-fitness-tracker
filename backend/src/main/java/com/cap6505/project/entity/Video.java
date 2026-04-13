package com.cap6505.project.entity;

import com.cap6505.project.enums.BodySegment;
import com.cap6505.project.enums.CorrectiveExercise;
import com.cap6505.project.enums.CooldownExercise;
import com.cap6505.project.enums.Equipment;
import com.cap6505.project.enums.MovementPattern;
import com.cap6505.project.enums.WarmupExercise;
import com.cap6505.project.enums.TargetMusculature;
import com.cap6505.project.enums.Difficulty;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "videos")
public class Video {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Difficulty difficulty;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovementPattern movementPattern;

    @ElementCollection
    @CollectionTable(name = "video_target_musculature", joinColumns = @JoinColumn(name = "video_id"))
    @Column(name = "target_musculature")
    @Enumerated(EnumType.STRING)
    private List<TargetMusculature> targetMusculature = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BodySegment bodySegment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Equipment equipment;

    @Enumerated(EnumType.STRING)
    private CorrectiveExercise correctiveExercise;

    @Enumerated(EnumType.STRING)
    private WarmupExercise warmupExercise;

    @Enumerated(EnumType.STRING)
    private CooldownExercise cooldownExercise;

    @Column(nullable = false)
    private String videoKey;

    @Column(nullable = false)
    private String thumbnailKey;

    @Column(nullable = false)
    private Integer durationSeconds;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Difficulty getDifficulty() { return difficulty; }
    public void setDifficulty(Difficulty difficulty) { this.difficulty = difficulty; }
    public MovementPattern getMovementPattern() { return movementPattern; }
    public void setMovementPattern(MovementPattern movementPattern) { this.movementPattern = movementPattern; }
    public List<TargetMusculature> getTargetMusculature() { return targetMusculature; }
    public void setTargetMusculature(List<TargetMusculature> targetMusculature) { this.targetMusculature = targetMusculature; }
    public BodySegment getBodySegment() { return bodySegment; }
    public void setBodySegment(BodySegment bodySegment) { this.bodySegment = bodySegment; }
    public CorrectiveExercise getCorrectiveExercise() { return correctiveExercise; }
    public void setCorrectiveExercise(CorrectiveExercise correctiveExercise) { this.correctiveExercise = correctiveExercise; }
    public Equipment getEquipment() { return equipment; }
    public void setEquipment(Equipment equipment) { this.equipment = equipment; }
    public WarmupExercise getWarmupExercise() { return warmupExercise; }
    public void setWarmupExercise(WarmupExercise warmupExercise) { this.warmupExercise = warmupExercise; }
    public CooldownExercise getCooldownExercise() { return cooldownExercise; }
    public void setCooldownExercise(CooldownExercise cooldownExercise) { this.cooldownExercise = cooldownExercise; }
    public String getVideoKey() { return videoKey; }
    public void setVideoKey(String videoKey) { this.videoKey = videoKey; }
    public String getThumbnailKey() { return thumbnailKey; }
    public void setThumbnailKey(String thumbnailKey) { this.thumbnailKey = thumbnailKey; }
    public Integer getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(Integer durationSeconds) { this.durationSeconds = durationSeconds; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
