package com.cap6505.project.dto;

import com.cap6505.project.enums.BodySegment;
import com.cap6505.project.enums.CorrectiveExercise;
import com.cap6505.project.enums.CooldownExercise;
import com.cap6505.project.enums.Equipment;
import com.cap6505.project.enums.MovementPattern;
import com.cap6505.project.enums.WarmupExercise;
import com.cap6505.project.enums.TargetMusculature;
import com.cap6505.project.enums.Difficulty;
import java.time.LocalDateTime;
import java.util.List;

public record VideoCreateResponse(
        Long id,
        String title,
        Difficulty difficulty,
        MovementPattern movementPattern,
        List<TargetMusculature> targetMusculature,
        BodySegment bodySegment,
        Equipment equipment,
        CorrectiveExercise correctiveExercise,
        WarmupExercise warmupExercise,
        CooldownExercise cooldownExercise,
        String videoKey,
        String thumbnailKey,
        Integer durationSeconds,
        LocalDateTime createdAt
) {
}
