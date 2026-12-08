package com.socioconnect.match;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;

    public MatchController(
            MatchService matchService
    ) {
        this.matchService = matchService;
    }

    @GetMapping
    public ResponseEntity<List<MatchDtos.MatchResponse>> getMyMatches() {

        return ResponseEntity.ok(
                matchService.getMyMatches()
        );
    }
}