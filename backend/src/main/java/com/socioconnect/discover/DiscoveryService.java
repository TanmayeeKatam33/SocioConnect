package com.socioconnect.discovery;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.connection.ConnectionRepository;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.skip.SkippedProfileRepository;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class DiscoveryService {
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;
    private final CompatibilityService compatibilityService;
    private final SkippedProfileRepository skippedProfileRepository;
    private final MatchRepository matchRepository;
    private final ConnectionRepository connectionRepository;
    private final UserBlockRepository userBlockRepository;

    public DiscoveryService(
            UserRepository userRepository,
            CurrentUserService currentUserService,
            CompatibilityService compatibilityService,
            SkippedProfileRepository skippedProfileRepository,
            MatchRepository matchRepository,
            ConnectionRepository connectionRepository,
            UserBlockRepository userBlockRepository
    ) {
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
        this.compatibilityService = compatibilityService;
        this.skippedProfileRepository = skippedProfileRepository;
        this.matchRepository = matchRepository;
        this.connectionRepository = connectionRepository;
        this.userBlockRepository = userBlockRepository;
    }

    public List<DiscoveryDtos.DiscoveryProfileResponse> discover() {
        return discover(false, null, false);
    }

    public List<DiscoveryDtos.DiscoveryProfileResponse> discover(
            boolean sameGender, String genderFilter
    ) {
        return discover(sameGender, genderFilter, false);
    }

    public List<DiscoveryDtos.DiscoveryProfileResponse> discover(
            boolean sameGender, String genderFilter, boolean availableNowOnly
    ) {
        User currentUser = currentUserService.getCurrentUser();
        String myGender = normalizeGender(currentUser.getGender());
        String requestedGender = normalizeGender(genderFilter);

        if (sameGender && (myGender == null || "prefer not to say".equals(myGender))) {
            return List.of();
        }

        return userRepository.findAll().stream()
                .filter(candidate -> !candidate.getId().equals(currentUser.getId()))
                .filter(candidate -> Boolean.TRUE.equals(candidate.getProfileCompleted()))
                .filter(candidate -> !userBlockRepository.isBlockedEitherDirection(
                        currentUser.getId(), candidate.getId()))
                .filter(candidate -> !skippedProfileRepository.existsByUserIdAndSkippedUserId(
                        currentUser.getId(), candidate.getId()))
                .filter(candidate -> {
                    boolean alreadyMatched = matchRepository.areMatched(
                            currentUser.getId(), candidate.getId());
                    // Existing matches are included only in the Available Now view.
                    if (availableNowOnly && alreadyMatched) return true;
                    if (alreadyMatched) return false;
                    return !connectionRepository.existsBySenderIdAndReceiverIdOrSenderIdAndReceiverId(
                            currentUser.getId(), candidate.getId(),
                            candidate.getId(), currentUser.getId());
                })
                .filter(candidate -> {
                    if (!sameGender) return true;
                    String candidateGender = normalizeGender(candidate.getGender());
                    return candidateGender != null && candidateGender.equals(myGender);
                })
                .filter(candidate -> {
                    if (requestedGender == null || "all".equals(requestedGender)) return true;
                    String candidateGender = normalizeGender(candidate.getGender());
                    return candidateGender != null && candidateGender.equals(requestedGender);
                })
                .map(candidate -> createDiscoveryProfile(currentUser, candidate))
                .filter(profile -> !availableNowOnly || Boolean.TRUE.equals(profile.availableNow()))
                .sorted(Comparator.comparing(
                        DiscoveryDtos.DiscoveryProfileResponse::compatibilityScore
                ).reversed())
                .toList();
    }

    private String normalizeGender(String gender) {
        if (gender == null || gender.isBlank()) return null;
        return gender.trim().toLowerCase(Locale.ROOT);
    }

    private DiscoveryDtos.DiscoveryProfileResponse createDiscoveryProfile(
            User currentUser, User candidate
    ) {
        CompatibilityService.CompatibilityResult result =
                compatibilityService.calculate(currentUser, candidate);

        return new DiscoveryDtos.DiscoveryProfileResponse(
                candidate.getId(),
                candidate.getFullName(),
                candidate.getAge(),
                candidate.getGender(),
                candidate.getCity(),
                candidate.getBio(),
                candidate.getProfileImageUrl(),
                candidate.getVerified(),
                candidate.getTrustScore(),
                candidate.getAverageRating(),
                candidate.getReviewCount(),
                candidate.isNewUser(),
                candidate.getInterests(),
                result.commonInterests(),
                result.distanceKm(),
                result.interestScore(),
                result.distanceScore(),
                result.availabilityScore(),
                result.compatibilityScore(),
                result.availableNow(),
                result.availabilityLabel(),
                matchRepository.areMatched(currentUser.getId(), candidate.getId())
        );
    }
}
