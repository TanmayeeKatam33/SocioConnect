package com.socioconnect.user;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDtos.UserResponse> getMyProfile(
            Authentication authentication
    ) {
        String email = authentication.getName();

        return ResponseEntity.ok(
                userService.getMyProfile(email)
        );
    }

    @PutMapping("/me")
    public ResponseEntity<UserDtos.UserResponse> updateMyProfile(
            Authentication authentication,
            @RequestBody UserDtos.ProfileUpdateRequest request
    ) {
        String email = authentication.getName();

        return ResponseEntity.ok(
                userService.updateProfile(email, request)
        );
    }

    @PostMapping("/me/photo")
    public ResponseEntity<UserDtos.UserResponse> uploadMyPhoto(
            Authentication authentication,
            @RequestParam(value = "photo", required = false) MultipartFile photo,
            @RequestParam(value = "verificationSessionToken", required = false) String verificationSessionToken
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(userService.updateProfilePhoto(email, photo, verificationSessionToken));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserDtos.PublicProfileResponse> getPublicProfile(
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(
                userService.getPublicProfile(userId)
        );
    }
}
