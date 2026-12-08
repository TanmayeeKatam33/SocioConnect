package com.socioconnect.safety;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/safety")
public class SafetyController {

    private final SafetyService safetyService;

    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    @GetMapping("/emergency-contact")
    public ResponseEntity<SafetyDtos.EmergencyContactResponse> getEmergencyContact() {
        return ResponseEntity.ok(safetyService.getMyEmergencyContact());
    }

    @PutMapping("/emergency-contact")
    public ResponseEntity<SafetyDtos.EmergencyContactResponse> saveEmergencyContact(
            @RequestBody SafetyDtos.EmergencyContactRequest request
    ) {
        return ResponseEntity.ok(safetyService.saveMyEmergencyContact(request));
    }

    @DeleteMapping("/emergency-contact")
    public ResponseEntity<Map<String, String>> deleteEmergencyContact() {
        safetyService.deleteMyEmergencyContact();
        return ResponseEntity.ok(Map.of("message", "Emergency contact deleted."));
    }

    @PostMapping("/sos/{meetupId}")
    public ResponseEntity<SafetyDtos.SosAlertResponse> triggerSos(
            @PathVariable Long meetupId,
            @RequestBody(required = false) SafetyDtos.TriggerSosRequest request
    ) {
        return ResponseEntity.ok(safetyService.triggerSos(meetupId, request));
    }

    @PostMapping("/sos")
    public ResponseEntity<SafetyDtos.SosAlertResponse> triggerStandaloneSos(
            @RequestBody(required = false) SafetyDtos.TriggerSosRequest request
    ) {
        return ResponseEntity.ok(safetyService.triggerStandaloneSos(request));
    }

    @GetMapping("/sos/{meetupId}")
    public ResponseEntity<List<SafetyDtos.SosAlertResponse>> getSosHistory(@PathVariable Long meetupId) {
        return ResponseEntity.ok(safetyService.getMySosAlertsForMeetup(meetupId));
    }

    @PostMapping("/block/{userId}")
    public ResponseEntity<Map<String, String>> blockUser(@PathVariable Long userId) {
        safetyService.blockUser(userId);
        return ResponseEntity.ok(Map.of("message", "User has been blocked."));
    }

    @DeleteMapping("/block/{userId}")
    public ResponseEntity<Map<String, String>> unblockUser(@PathVariable Long userId) {
        safetyService.unblockUser(userId);
        return ResponseEntity.ok(Map.of("message", "User has been unblocked."));
    }

    @GetMapping("/blocked")
    public ResponseEntity<List<SafetyDtos.BlockedUserResponse>> getBlockedUsers() {
        return ResponseEntity.ok(safetyService.getBlockedUsers());
    }

    @PostMapping("/report/{userId}")
    public ResponseEntity<SafetyDtos.ReportResponse> reportUser(
            @PathVariable Long userId,
            @RequestBody SafetyDtos.ReportUserRequest request
    ) {
        return ResponseEntity.ok(safetyService.reportUser(userId, request));
    }
}
