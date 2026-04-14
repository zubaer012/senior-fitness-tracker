package com.cap6505.project.service;

import com.cap6505.project.dto.VideoCreateRequest;
import com.cap6505.project.dto.VideoCreateResponse;
import com.cap6505.project.dto.VideoListResponse;
import com.cap6505.project.dto.VideoUrlResponse;
import com.cap6505.project.entity.Video;
import com.cap6505.project.repository.VideoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class VideoService {

    @Autowired
    private VideoRepository videoRepository;

    @Autowired
    private FirebaseStorageService firebaseStorageService;

    public List<VideoListResponse> listVideos() {
        return videoRepository.findAll().stream().map(video -> {
            try {
                String thumbnailUrl = firebaseStorageService.generateReadUrl(video.getThumbnailKey(), 12, TimeUnit.HOURS);
                String thumbnailExpiresAt = firebaseStorageService.expiresAt(12, TimeUnit.HOURS);
                return new VideoListResponse(
                        video.getId(),
                        video.getTitle(),
                        video.getDifficulty(),
                        video.getMovementPattern(),
                        video.getTargetMusculature(),
                        video.getBodySegment(),
                        video.getEquipment(),
                        video.getCorrectiveExercise(),
                        video.getWarmupExercise(),
                        video.getCooldownExercise(),
                        video.getDurationSeconds(),
                        thumbnailUrl,
                        thumbnailExpiresAt
                );
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to generate thumbnail URL");
            }
        }).toList();
    }

    public VideoUrlResponse getVideoUrl(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Video not found"));
        try {
            String videoUrl = firebaseStorageService.generateReadUrl(video.getVideoKey(), 12, TimeUnit.HOURS);
            String expiresAt = firebaseStorageService.expiresAt(12, TimeUnit.HOURS);
            return new VideoUrlResponse(videoUrl, expiresAt);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to generate video URL");
        }
    }

    private Video toEntity(VideoCreateRequest request) {
        Video video = new Video();
        video.setTitle(request.title());
        video.setDifficulty(request.difficulty());
        video.setMovementPattern(request.movementPattern());
        video.setTargetMusculature(request.targetMusculature());
        video.setBodySegment(request.bodySegment());
        video.setEquipment(request.equipment());
        video.setCorrectiveExercise(request.correctiveExercise());
        video.setWarmupExercise(request.warmupExercise());
        video.setCooldownExercise(request.cooldownExercise());
        video.setVideoKey(request.videoKey());
        video.setThumbnailKey(request.thumbnailKey());
        video.setDurationSeconds(request.durationSeconds());
        return video;
    }

    public VideoCreateResponse createVideo(VideoCreateRequest request) {
        Video saved = videoRepository.save(toEntity(request));
        return new VideoCreateResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getDifficulty(),
                saved.getMovementPattern(),
                saved.getTargetMusculature(),
                saved.getBodySegment(),
                saved.getEquipment(),
                saved.getCorrectiveExercise(),
                saved.getWarmupExercise(),
                saved.getCooldownExercise(),
                saved.getVideoKey(),
                saved.getThumbnailKey(),
                saved.getDurationSeconds(),
                saved.getCreatedAt()
        );
    }
}
