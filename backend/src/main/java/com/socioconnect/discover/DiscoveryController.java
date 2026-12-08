package com.socioconnect.discovery;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/discover")
public class DiscoveryController {
    private final DiscoveryService discoveryService;

    public DiscoveryController(DiscoveryService discoveryService) {
        this.discoveryService = discoveryService;
    }

    @GetMapping
    public ResponseEntity<List<DiscoveryDtos.DiscoveryProfileResponse>> discover(
            @RequestParam(name = "sameGender", defaultValue = "false") boolean sameGender,
            @RequestParam(name = "gender", required = false) String gender,
            @RequestParam(name = "availableNow", defaultValue = "false") boolean availableNow
    ) {
        return ResponseEntity.ok(
                discoveryService.discover(sameGender, gender, availableNow)
        );
    }
}
