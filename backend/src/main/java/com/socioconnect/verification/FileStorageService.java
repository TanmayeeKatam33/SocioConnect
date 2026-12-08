package com.socioconnect.verification;

import com.socioconnect.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png"
    );

    private final Path profilePhotosDir;

    public FileStorageService(@Value("${app.storage.upload-dir:uploads}") String uploadDir) {
        this.profilePhotosDir = Paths.get(uploadDir, "profile-photos").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.profilePhotosDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize profile photo storage directory", ex);
        }
    }

    public StoredPhoto storeProfilePhoto(MultipartFile file) {
        validateImageFile(file, "profile photo");

        String extension = detectExtension(file);
        String filename = UUID.randomUUID() + "." + extension;
        Path targetLocation = profilePhotosDir.resolve(filename).normalize();

        if (!targetLocation.startsWith(profilePhotosDir)) {
            throw new BadRequestException("Invalid file path");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store profile photo", ex);
        }

        return new StoredPhoto(filename, "/api/files/profile-photos/" + filename, null);
    }

    public void validateImageFile(MultipartFile file, String label) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("A valid " + label + " file is required.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("The " + label + " must be 5 MB or smaller.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only JPG, JPEG, and PNG images are allowed.");
        }
        if (!hasValidImageSignature(file)) {
            throw new BadRequestException("Invalid image file content. Please upload a valid JPG or PNG image.");
        }
    }

    public Resource loadProfilePhoto(String filename) {
        if (filename == null || filename.isBlank() || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BadRequestException("Invalid photo filename");
        }

        Path filePath = profilePhotosDir.resolve(filename).normalize();
        if (!filePath.startsWith(profilePhotosDir) || !Files.exists(filePath)) {
            return null;
        }

        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException ex) {
            return null;
        }
    }

    public byte[] loadProfilePhotoBytes(String filename) {
        if (filename == null || filename.isBlank() || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BadRequestException("Invalid photo filename");
        }

        Path filePath = profilePhotosDir.resolve(filename).normalize();
        if (!filePath.startsWith(profilePhotosDir) || !Files.exists(filePath)) {
            throw new BadRequestException("Profile photo file could not be found.");
        }

        try {
            return Files.readAllBytes(filePath);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read stored profile photo", ex);
        }
    }

    private String detectExtension(MultipartFile file) {
        String contentType = file.getContentType();
        if ("image/png".equalsIgnoreCase(contentType)) {
            return "png";
        }
        return "jpg";
    }

    private boolean hasValidImageSignature(MultipartFile file) {
        try (InputStream is = file.getInputStream()) {
            byte[] header = is.readNBytes(8);
            if (header.length < 3) {
                return false;
            }
            boolean isJpeg = (header[0] & 0xFF) == 0xFF
                    && (header[1] & 0xFF) == 0xD8
                    && (header[2] & 0xFF) == 0xFF;
            boolean isPng = header.length >= 8
                    && (header[0] & 0xFF) == 0x89
                    && (header[1] & 0xFF) == 0x50
                    && (header[2] & 0xFF) == 0x4E
                    && (header[3] & 0xFF) == 0x47;
            return isJpeg || isPng;
        } catch (IOException ex) {
            return false;
        }
    }

    public record StoredPhoto(String filename, String url, String publicId) {
    }
}
