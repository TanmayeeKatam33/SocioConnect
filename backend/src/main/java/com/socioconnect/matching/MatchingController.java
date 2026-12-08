package com.socioconnect.matching;

/**
 * Legacy scaffold placeholder.
 * Conflicting /api/matches/discover and /api/matches/{id}/like mappings have been disabled
 * because DiscoveryController (/api/discover via DiscoveryService) and ConnectionController
 * (/api/connections/{userId}) enforce blocking, skipping, matching, and gender filters.
 * Active mutual matches are served by com.socioconnect.match.MatchController (/api/matches).
 */
final class MatchingController {

    private MatchingController() {
    }
}
