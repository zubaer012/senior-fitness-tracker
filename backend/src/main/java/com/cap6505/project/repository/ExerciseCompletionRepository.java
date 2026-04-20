package com.cap6505.project.repository;

import com.cap6505.project.entity.ExerciseCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ExerciseCompletionRepository extends JpaRepository<ExerciseCompletion, Long> {
    List<ExerciseCompletion> findByUserId(String userId);

    @Query("SELECT c FROM ExerciseCompletion c WHERE c.userId = :userId AND c.exerciseId = :exerciseId AND c.completedAt >= :start AND c.completedAt < :end")
    List<ExerciseCompletion> findTodayByUserAndExercise(@Param("userId") String userId,
                                                        @Param("exerciseId") String exerciseId,
                                                        @Param("start") LocalDateTime start,
                                                        @Param("end") LocalDateTime end);
}
