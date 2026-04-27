package com.cap6505.project.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

import jakarta.annotation.PostConstruct;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Base64;

@Configuration
public class FirebaseConfig {

    @Value("${firebase.storage.bucket}")
    private String bucketName;

    @Value("${firebase.service-account-path:#{null}}")
    private Resource serviceAccountResource;

    @Value("${firebase.service-account-json:#{null}}")
    private String serviceAccountJson;

    @PostConstruct
    public void initializeFirebase() throws IOException {
        if (FirebaseApp.getApps().isEmpty()) {
            InputStream serviceAccount;
            if (serviceAccountJson != null && !serviceAccountJson.isBlank()) {
                byte[] decoded = Base64.getDecoder().decode(serviceAccountJson);
                serviceAccount = new ByteArrayInputStream(decoded);
            } else {
                serviceAccount = serviceAccountResource.getInputStream();
            }
            try (serviceAccount) {
                GoogleCredentials credentials = GoogleCredentials.fromStream(serviceAccount);
                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(credentials)
                        .setStorageBucket(bucketName)
                        .build();
                FirebaseApp.initializeApp(options);
            }
        }
    }
}
