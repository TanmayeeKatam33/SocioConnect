package com.socioconnect.auth;

import java.util.Set;

public final class RegistrationDraftDtos {
    private RegistrationDraftDtos() {}
    public record StartRequest(String fullName, String email, String phone, String password, String verificationSessionToken) {}
    public record VerifyOtpRequest(String email, String otp) {}
    public record EmailRequest(String email) {}
    public record MessageResponse(String message) {}
    public record VerifiedResponse(String message, String registrationToken) {}
    public record CompleteRequest(String registrationToken, Integer age, String gender, String city, Double latitude, Double longitude, String bio, Set<String> interests) {}
}
