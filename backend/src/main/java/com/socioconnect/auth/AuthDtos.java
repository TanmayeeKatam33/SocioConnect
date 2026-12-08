
package com.socioconnect.auth;

public class AuthDtos {

    public record RegisterRequest(
            String fullName,
            String email,
            String phone,
            String password,
            String verificationSessionToken
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}

    public record AuthResponse(
            String token,
            Long userId,
            String fullName,
            String email,
            Boolean profileCompleted
    ) {}

    public record MessageResponse(
            String message
    ) {}

    public record EmailOtpRequest(
            String email,
            String otp
    ) {}

    public record EmailRequest(
            String email
    ) {}
}
