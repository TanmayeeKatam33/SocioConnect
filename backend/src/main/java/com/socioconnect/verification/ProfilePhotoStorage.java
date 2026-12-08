package com.socioconnect.verification;

import org.springframework.web.multipart.MultipartFile;

/**
 * Stores new profile photos and removes a previous Cloudinary asset after a successful replacement.
 * Existing local {@code /api/files/profile-photos/...} URLs stay readable through {@link FileStorageService}.
 */
public interface ProfilePhotoStorage {

    FileStorageService.StoredPhoto storeProfilePhoto(MultipartFile file);

    void validateImageFile(MultipartFile file, String label);

    /**
     * Deletes {@code previousPublicId} only when it refers to a different Cloudinary asset than the replacement.
     * Local photos have no public id and are left on disk.
     */
    void deleteReplacedCloudinaryAsset(String previousPublicId, String replacementPublicId);

    byte[] loadPhotoBytes(String filename, String publicId, String photoUrl);
}
