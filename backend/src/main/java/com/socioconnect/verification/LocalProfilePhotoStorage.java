package com.socioconnect.verification;

import org.springframework.web.multipart.MultipartFile;

/**
 * Disk-backed storage used by unit tests. Production uploads go through
 * {@link CloudinaryProfilePhotoStorage}; this type is not a Spring bean.
 */
public class LocalProfilePhotoStorage implements ProfilePhotoStorage {

    private final FileStorageService fileStorageService;

    public LocalProfilePhotoStorage(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @Override
    public FileStorageService.StoredPhoto storeProfilePhoto(MultipartFile file) {
        return fileStorageService.storeProfilePhoto(file);
    }

    @Override
    public void validateImageFile(MultipartFile file, String label) {
        fileStorageService.validateImageFile(file, label);
    }

    @Override
    public void deleteReplacedCloudinaryAsset(String previousPublicId, String replacementPublicId) {
        // Local files are not Cloudinary assets.
    }

    @Override
    public byte[] loadPhotoBytes(String filename, String publicId, String photoUrl) {
        return fileStorageService.loadProfilePhotoBytes(filename);
    }
}
