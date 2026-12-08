package com.socioconnect.config;

import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final UserRepository userRepository;

    public PublicController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getPublicStats() {
        List<User> users = userRepository.findAll();
        long memberCount = users.stream()
                .filter(user -> Boolean.TRUE.equals(user.getVerified()))
                .count();

        Map<String, Long> interestCounts = new HashMap<>();
        for (User user : users) {
            if (user.getInterests() == null) {
                continue;
            }
            for (String interest : user.getInterests()) {
                if (interest != null && !interest.isBlank()) {
                    interestCounts.merge(interest.trim(), 1L, Long::sum);
                }
            }
        }

        List<Map<String, Object>> topInterests = interestCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(6)
                .map(entry -> Map.<String, Object>of(
                        "name", entry.getKey(),
                        "count", entry.getValue()
                ))
                .toList();

        return ResponseEntity.ok(Map.of(
                "members", memberCount,
                "topInterests", topInterests
        ));
    }
}
