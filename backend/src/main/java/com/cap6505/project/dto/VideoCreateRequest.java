package com.cap6505.project.dto;

import com.cap6505.project.enums.BodySegment;
import com.cap6505.project.enums.CorrectiveExercise;
import com.cap6505.project.enums.CooldownExercise;
import com.cap6505.project.enums.Equipment;
import com.cap6505.project.enums.MovementPattern;
import com.cap6505.project.enums.WarmupExercise;
import com.cap6505.project.enums.TargetMusculature;
import java.util.List;
import com.cap6505.project.enums.Difficulty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record VideoCreateRequest(
        @NotBlank @Size(max = 50) String title,
        @NotNull Difficulty difficulty,
        @NotNull MovementPattern movementPattern,
        @NotNull @NotEmpty List<TargetMusculature> targetMusculature,
        @NotNull BodySegment bodySegment,
        @NotNull Equipment equipment,
        CorrectiveExercise correctiveExercise,
        WarmupExercise warmupExercise,
        CooldownExercise cooldownExercise,
        @NotBlank @Pattern(regexp = "^videos/[a-f0-9\\-]{36}\\.mp4$") String videoKey,
        @NotBlank @Pattern(regexp = "^thumbnails/[a-f0-9\\-]{36}\\.jpg$") String thumbnailKey,
        @NotNull @Positive @Max(86400) Integer durationSeconds
) {
}
