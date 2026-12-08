package com.socioconnect.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final RegistrationDraftService drafts;
    public AuthController(AuthService authService, RegistrationDraftService drafts) { this.authService = authService; this.drafts = drafts; }
    @PostMapping("/register") public ResponseEntity<RegistrationDraftDtos.MessageResponse> register(@RequestBody RegistrationDraftDtos.StartRequest request) { return ResponseEntity.ok(drafts.startRegistration(request)); }
    @PostMapping("/login") public ResponseEntity<AuthDtos.AuthResponse> login(@RequestBody AuthDtos.LoginRequest request) { return ResponseEntity.ok(authService.login(request)); }
    @PostMapping("/verify-otp") public ResponseEntity<?> verifyOtp(@RequestBody RegistrationDraftDtos.VerifyOtpRequest request) { return ResponseEntity.ok(drafts.verifyOtp(request)); }
    @PostMapping("/resend-otp") public ResponseEntity<RegistrationDraftDtos.MessageResponse> resendOtp(@RequestBody RegistrationDraftDtos.EmailRequest request) { return ResponseEntity.ok(drafts.resendOtp(request)); }
    @PostMapping("/complete-registration") public ResponseEntity<AuthDtos.AuthResponse> complete(@RequestBody RegistrationDraftDtos.CompleteRequest request) { return ResponseEntity.ok(drafts.completeRegistration(request)); }
}
