package com.socioconnect.discovery;

import com.socioconnect.availability.UserAvailability;
import com.socioconnect.availability.UserAvailabilityRepository;
import com.socioconnect.user.User;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class CompatibilityService {

    private final DistanceService distanceService;
    private final UserAvailabilityRepository availabilityRepository;

    public CompatibilityService(
            DistanceService distanceService,
            UserAvailabilityRepository availabilityRepository
    ) {
        this.distanceService = distanceService;
        this.availabilityRepository = availabilityRepository;
    }

    public CompatibilityResult calculate(User currentUser, User candidate) {
        Set<String> currentInterests = normalizeInterests(currentUser.getInterests());
        Set<String> candidateInterests = normalizeInterests(candidate.getInterests());

        Set<String> commonInterests = new HashSet<>(currentInterests);
        commonInterests.retainAll(candidateInterests);

        Set<String> allInterests = new HashSet<>(currentInterests);
        allInterests.addAll(candidateInterests);

        double jaccard = allInterests.isEmpty()
                ? 0.0
                : (double) commonInterests.size() / allInterests.size();
        double interestScore = jaccard * 40.0;

        Double distanceKm = null;
        double distanceScore = 0.0;
        if (currentUser.getLatitude() != null && currentUser.getLongitude() != null
                && candidate.getLatitude() != null && candidate.getLongitude() != null) {
            distanceKm = distanceService.calculateDistanceKm(
                    currentUser.getLatitude(), currentUser.getLongitude(),
                    candidate.getLatitude(), candidate.getLongitude()
            );
            distanceScore = distanceService.calculateDistanceScore(distanceKm);
        }

        List<UserAvailability> mySlots =
                availabilityRepository.findByUserIdOrderByStartAtAsc(currentUser.getId());
        List<UserAvailability> theirSlots =
                availabilityRepository.findByUserIdOrderByStartAtAsc(candidate.getId());

        double availabilityScore = calculateAvailabilityOverlap(mySlots, theirSlots);
        boolean availableNow = isAvailableNow(theirSlots);

        double total = interestScore + distanceScore + availabilityScore;
        return new CompatibilityResult(
                round(total), round(interestScore), round(distanceScore),
                round(availabilityScore), distanceKm == null ? null : round(distanceKm),
                commonInterests, availableNow, availabilityLabel(theirSlots)
        );
    }

    private double calculateAvailabilityOverlap(
            List<UserAvailability> first, List<UserAvailability> second
    ) {
        double bestRatio = 0.0;
        for (UserAvailability a : first) {
            Instant aStart = a.getStartAt().atZone(zone(a)).toInstant();
            Instant aEnd = a.getEndAt().atZone(zone(a)).toInstant();
            for (UserAvailability b : second) {
                Instant bStart = b.getStartAt().atZone(zone(b)).toInstant();
                Instant bEnd = b.getEndAt().atZone(zone(b)).toInstant();
                Instant start = aStart.isAfter(bStart) ? aStart : bStart;
                Instant end = aEnd.isBefore(bEnd) ? aEnd : bEnd;
                if (end.isAfter(start)) {
                    double overlap = (double) (end.toEpochMilli() - start.toEpochMilli());
                    double shorter = Math.min(
                            aEnd.toEpochMilli() - aStart.toEpochMilli(),
                            bEnd.toEpochMilli() - bStart.toEpochMilli()
                    );
                    if (shorter > 0) bestRatio = Math.max(bestRatio, overlap / shorter);
                }
            }
        }
        return Math.min(30.0, bestRatio * 30.0);
    }

    private boolean isAvailableNow(List<UserAvailability> slots) {
        Instant now = Instant.now();
        return slots.stream().anyMatch(slot -> {
            Instant start = slot.getStartAt().atZone(zone(slot)).toInstant();
            Instant end = slot.getEndAt().atZone(zone(slot)).toInstant();
            return !now.isBefore(start) && now.isBefore(end);
        });
    }

    private String availabilityLabel(List<UserAvailability> slots) {
        Instant now = Instant.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("h:mm a");
        for (UserAvailability slot : slots) {
            ZoneId slotZone = zone(slot);
            Instant start = slot.getStartAt().atZone(slotZone).toInstant();
            Instant end = slot.getEndAt().atZone(slotZone).toInstant();
            if (!now.isBefore(start) && now.isBefore(end)) {
                return "Available now · "
                        + formatter.format(slot.getStartAt().atZone(slotZone))
                        + "–" + formatter.format(slot.getEndAt().atZone(slotZone));
            }
        }
        return null;
    }

    private ZoneId zone(UserAvailability slot) {
        try {
            return ZoneId.of(slot.getTimezoneId());
        } catch (Exception ignored) {
            return ZoneId.of("UTC");
        }
    }

    private Set<String> normalizeInterests(Set<String> interests) {
        Set<String> normalized = new HashSet<>();
        if (interests != null) {
            for (String interest : interests) {
                if (interest != null && !interest.isBlank()) {
                    normalized.add(interest.trim().toLowerCase());
                }
            }
        }
        return normalized;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    public record CompatibilityResult(
            double compatibilityScore,
            double interestScore,
            double distanceScore,
            double availabilityScore,
            Double distanceKm,
            Set<String> commonInterests,
            boolean availableNow,
            String availabilityLabel
    ) {}
}
