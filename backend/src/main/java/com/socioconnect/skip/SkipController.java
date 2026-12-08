package com.socioconnect.skip;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/skips")
public class SkipController {

    private final SkipService skipService;

    public SkipController(SkipService skipService) {
        this.skipService = skipService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<Map<String, String>> skipUser(
            @PathVariable Long userId
    ) {
        skipService.skipUser(userId);
        return ResponseEntity.ok(Map.of("message", "Profile skipped."));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Map<String, String>> removeSkip(
            @PathVariable Long userId
    ) {
        skipService.removeSkip(userId);
        return ResponseEntity.ok(Map.of("message", "Skip removed."));
    }
}
