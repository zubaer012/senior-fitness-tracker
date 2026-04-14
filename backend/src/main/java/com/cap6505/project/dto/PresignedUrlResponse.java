package com.cap6505.project.dto;

public record PresignedUrlResponse(
        String videoUploadUrl,
        String videoKey,
        String thumbnailUploadUrl,
        String thumbnailKey
) {
}
