package com.cap6505.project.controller;

import com.cap6505.project.dto.VideoCreateRequest;
import com.cap6505.project.dto.VideoCreateResponse;
import com.cap6505.project.dto.VideoListResponse;
import com.cap6505.project.dto.VideoUrlResponse;
import com.cap6505.project.service.VideoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/videos")
public class VideoController {

    @Autowired
    private VideoService videoService;

    @GetMapping
    public ResponseEntity<List<VideoListResponse>> listVideos() {
        return ResponseEntity.ok(videoService.listVideos());
    }

    @GetMapping("/{id}/video-url")
    public ResponseEntity<VideoUrlResponse> getVideoUrl(@PathVariable Long id) {
        return ResponseEntity.ok(videoService.getVideoUrl(id));
    }

    @PostMapping
    public ResponseEntity<VideoCreateResponse> createVideo(@Valid @RequestBody VideoCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(videoService.createVideo(request));
    }
}
