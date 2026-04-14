package com.cap6505.project.service;

import com.cap6505.project.dto.PresignedUrlResponse;
import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.HttpMethod;
import com.google.cloud.storage.Storage;
import com.google.firebase.cloud.StorageClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URL;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class FirebaseStorageService {

    @Value("${firebase.storage.bucket}")
    private String bucketName;

    @Value("${firebase.storage.video-folder}")
    private String videoFolder;

    @Value("${firebase.storage.thumbnail-folder}")
    private String thumbnailFolder;

    public PresignedUrlResponse generatePresignedUrls() throws Exception {
        String id = UUID.randomUUID().toString();
        String videoKey = videoFolder + "/" + id + ".mp4";
        String thumbnailKey = thumbnailFolder + "/" + id + ".jpg";

        String videoUploadUrl = generateSignedPutUrl(videoKey, "video/mp4");
        String thumbnailUploadUrl = generateSignedPutUrl(thumbnailKey, "image/jpeg");

        return new PresignedUrlResponse(videoUploadUrl, videoKey, thumbnailUploadUrl, thumbnailKey);
    }

    public String generateReadUrl(String objectKey, long duration, TimeUnit unit) throws Exception {
        Storage storage = StorageClient.getInstance().bucket().getStorage();
        BlobInfo blobInfo = BlobInfo.newBuilder(bucketName, objectKey).build();
        URL signedUrl = storage.signUrl(
                blobInfo,
                duration,
                unit,
                Storage.SignUrlOption.httpMethod(HttpMethod.GET),
                Storage.SignUrlOption.withV4Signature()
        );
        return signedUrl.toString();
    }

    public String expiresAt(long duration, TimeUnit unit) {
        return Instant.now().plus(unit.toSeconds(duration), ChronoUnit.SECONDS).toString();
    }

    private String generateSignedPutUrl(String objectKey, String contentType) throws Exception {
        Storage storage = StorageClient.getInstance().bucket().getStorage();
        BlobInfo blobInfo = BlobInfo.newBuilder(bucketName, objectKey)
                .setContentType(contentType)
                .build();
        URL signedUrl = storage.signUrl(
                blobInfo,
                2, TimeUnit.HOURS,
                Storage.SignUrlOption.httpMethod(HttpMethod.PUT),
                Storage.SignUrlOption.withV4Signature(),
                Storage.SignUrlOption.withContentType()
        );
        return signedUrl.toString();
    }
}
