package com.socioconnect.verification;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.socioconnect.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Service
public class CloudinaryProfilePhotoStorage implements ProfilePhotoStorage {

    static final String PROFILE_FOLDER = "socioconnect/profile-photos";
    private static final long MAX_DOWNLOAD_BYTES = 5L * 1024 * 1024;

    private static final Logger log = LoggerFactory.getLogger(CloudinaryProfilePhotoStorage.class);

    private final FileStorageService fileStorageService;
    private final Cloudinary cloudinary;
    private final String cloudName;
    private final HttpClient httpClient;

    public CloudinaryProfilePhotoStorage(
            FileStorageService fileStorageService,
            @Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret
    ) {
        this.fileStorageService = fileStorageService;
        this.cloudName = cloudName == null ? "" : cloudName.trim();
        if (this.cloudName.isBlank() || apiKey == null || apiKey.isBlank() || apiSecret == null || apiSecret.isBlank()) {
            throw new IllegalStateException(
                    "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
            );
        }
        Map<String, String> config = new HashMap<>();
        config.put("cloud_name", this.cloudName);
        config.put("api_key", apiKey.trim());
        config.put("api_secret", apiSecret.trim());
        config.put("secure", "true");
        this.cloudinary = new Cloudinary(config);
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
    }

    @Override
    public void validateImageFile(MultipartFile file, String label) {
        fileStorageService.validateImageFile(file, label);
    }

    @Override
    public FileStorageService.StoredPhoto storeProfilePhoto(MultipartFile file) {
        validateImageFile(file, "profile photo");

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("A valid profile photo file is required.");
        }

        Map<?, ?> uploaded;
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> options = ObjectUtils.asMap(
                    "folder", PROFILE_FOLDER,
                    "resource_type", "image",
                    "unique_filename", true,
                    "overwrite", false,
                    "use_filename", false,
                    "allowed_formats", "jpg,jpeg,png"
            );
            Object raw = cloudinary.uploader().upload(bytes, options);
            if (!(raw instanceof Map<?, ?> result)) {
                throw new BadRequestException("Profile photo upload failed. Please try again.");
            }
            uploaded = result;
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Cloudinary profile photo upload failed ({})", ex.getClass().getSimpleName());
            throw new BadRequestException("Profile photo upload failed. Please try again.");
        }

        String secureUrl = stringValue(uploaded.get("secure_url"));
        String publicId = stringValue(uploaded.get("public_id"));
        if (!isOwnDeliveryUrl(secureUrl) || !isOwnPublicId(publicId)) {
            deleteQuietly(publicId);
            log.warn("Cloudinary upload returned an unexpected profile photo location");
            throw new BadRequestException("Profile photo upload failed. Please try again.");
        }

        return new FileStorageService.StoredPhoto(publicId, secureUrl, publicId);
    }

    @Override
    public void deleteReplacedCloudinaryAsset(String previousPublicId, String replacementPublicId) {
        String previous = normalize(previousPublicId);
        String replacement = normalize(replacementPublicId);
        if (previous == null || previous.equals(replacement)) {
            return;
        }
        if (!isOwnPublicId(previous)) {
            log.warn("Skipped deletion of a profile photo that is not a SocioConnect Cloudinary asset");
            return;
        }
        deleteQuietly(previous);
    }

    @Override
    public byte[] loadPhotoBytes(String filename, String publicId, String photoUrl) {
        String id = normalize(publicId);
        if (id != null) {
            String url = isOwnDeliveryUrl(photoUrl) ? photoUrl.trim() : cloudinary.url().secure(true).generate(id);
            if (!isOwnDeliveryUrl(url)) {
                throw new BadRequestException("Profile photo file could not be found.");
            }
            return download(url);
        }
        return fileStorageService.loadProfilePhotoBytes(filename);
    }

    private byte[] download(String url) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(15))
                .GET()
                .build();
        try {
            HttpResponse<InputStream> response = httpClient.send(request, HttpResponse.BodyHandlers.ofInputStream());
            if (response.statusCode() != 200) {
                throw new BadRequestException("Profile photo file could not be found.");
            }
            try (InputStream body = response.body()) {
                byte[] bytes = body.readNBytes((int) MAX_DOWNLOAD_BYTES + 1);
                if (bytes.length == 0 || bytes.length > MAX_DOWNLOAD_BYTES) {
                    throw new BadRequestException("Profile photo file could not be found.");
                }
                return bytes;
            }
        } catch (BadRequestException ex) {
            throw ex;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new BadRequestException("Profile photo file could not be found.");
        } catch (IOException ex) {
            throw new BadRequestException("Profile photo file could not be found.");
        }
    }

    private void deleteQuietly(String publicId) {
        if (!isOwnPublicId(publicId)) {
            return;
        }
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.asMap(
                    "resource_type", "image",
                    "invalidate", true
            ));
        } catch (Exception ex) {
            log.warn("Could not delete replaced Cloudinary profile photo ({})", ex.getClass().getSimpleName());
        }
    }

    private boolean isOwnDeliveryUrl(String url) {
        if (url == null || url.isBlank()) {
            return false;
        }
        try {
            URI uri = URI.create(url.trim());
            return "https".equalsIgnoreCase(uri.getScheme())
                    && "res.cloudinary.com".equalsIgnoreCase(uri.getHost())
                    && uri.getPath() != null
                    && uri.getPath().startsWith("/" + cloudName + "/");
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private boolean isOwnPublicId(String publicId) {
        String normalized = normalize(publicId);
        return normalized != null
                && normalized.startsWith(PROFILE_FOLDER + "/")
                && normalized.length() <= 255
                && normalized.matches("[A-Za-z0-9_\\-/]+");
    }

    private static String stringValue(Object value) {
        return value == null ? null : value.toString();
    }

    private static String normalize(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return null;
        }
        return publicId.trim();
    }
}
