package com.cap6505.project.controller;

import com.cap6505.project.dto.PresignedUrlResponse;
import com.cap6505.project.service.FirebaseStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    @Autowired
    private FirebaseStorageService firebaseStorageService;

    @GetMapping("/presigned-urls")
    public ResponseEntity<PresignedUrlResponse> getPresignedUrls() throws Exception {
        return ResponseEntity.ok(firebaseStorageService.generatePresignedUrls());
    }

}
