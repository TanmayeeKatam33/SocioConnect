package com.socioconnect.verification;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
public class FaceVerificationController {

    private final FaceVerificationService verificationService;
    private final FileStorageService fileStorageService;

    public FaceVerificationController(
            FaceVerificationService verificationService,
            FileStorageService fileStorageService
    ) {
        this.verificationService = verificationService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/api/verification/profile-photo")
    public ResponseEntity<FaceVerificationService.StartSessionResponse> uploadProfilePhoto(
            @RequestParam("photo") MultipartFile photo
    ) {
        return ResponseEntity.ok(verificationService.startSession(photo));
    }

    @PostMapping("/api/verification/complete")
    public ResponseEntity<FaceVerificationService.CompleteVerificationResponse> completeVerification(
            @RequestParam("sessionToken") String sessionToken,
            @RequestParam(value = "consentGiven", defaultValue = "false") boolean consentGiven,
            @RequestParam("liveFrames") List<MultipartFile> liveFrames
    ) {
        return ResponseEntity.ok(
                verificationService.completeVerification(
                        sessionToken,
                        consentGiven,
                        liveFrames
                )
        );
    }

    @GetMapping("/api/files/profile-photos/{filename}")
    public ResponseEntity<Resource> serveProfilePhoto(@PathVariable String filename) {
        Resource resource = fileStorageService.loadProfilePhoto(filename);
        if (resource == null || !resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        MediaType mediaType = filename.toLowerCase().endsWith(".png")
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS))
                .body(resource);
    }
}
