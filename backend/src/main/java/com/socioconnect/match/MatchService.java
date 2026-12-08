
package com.socioconnect.match;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.user.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final CurrentUserService currentUserService;
    private final UserBlockRepository userBlockRepository;

    public MatchService(
            MatchRepository matchRepository,
            CurrentUserService currentUserService,
            UserBlockRepository userBlockRepository
    ) {
        this.matchRepository = matchRepository;
        this.currentUserService = currentUserService;
        this.userBlockRepository = userBlockRepository;
    }

    @Transactional(readOnly = true)
    public List<MatchDtos.MatchResponse> getMyMatches() {

        User currentUser =
                currentUserService.getCurrentUser();

        return matchRepository
                .findByUser1IdOrUser2Id(
                        currentUser.getId(),
                        currentUser.getId()
                )
                .stream()
                .filter(match -> !userBlockRepository.isBlockedEitherDirection(
                        match.getUser1().getId(),
                        match.getUser2().getId()
                ))
                .map(match ->
                        MatchDtos.fromMatch(
                                match,
                                currentUser.getId()
                        )
                )
                .toList();
    }

    public boolean areMatched(
            Long firstUserId,
            Long secondUserId
    ) {
        return matchRepository.areMatched(
                firstUserId,
                secondUserId
        );
    }

    @Transactional
    public Match createMatch(
            User firstUser,
            User secondUser
    ) {

        if (firstUser.getId().equals(secondUser.getId())) {
            throw new BadRequestException(
                    "A user cannot match with themselves"
            );
        }

        if (userBlockRepository.isBlockedEitherDirection(firstUser.getId(), secondUser.getId())) {
            throw new ForbiddenException(
                    "Blocked users cannot be matched"
            );
        }

        Long user1Id = Math.min(
                firstUser.getId(),
                secondUser.getId()
        );

        Long user2Id = Math.max(
                firstUser.getId(),
                secondUser.getId()
        );

        return matchRepository
                .findByUser1IdAndUser2Id(
                        user1Id,
                        user2Id
                )
                .orElseGet(() -> {

                    Match match =
                            new Match(
                                    firstUser,
                                    secondUser
                            );

                    return matchRepository.save(match);
                });
    }
}
