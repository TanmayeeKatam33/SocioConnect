package com.socioconnect.skip;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SkipService {

    private final SkippedProfileRepository skippedProfileRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    public SkipService(
            SkippedProfileRepository skippedProfileRepository,
            UserRepository userRepository,
            CurrentUserService currentUserService
    ) {
        this.skippedProfileRepository = skippedProfileRepository;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public void skipUser(Long skippedUserId) {

        User currentUser = currentUserService.getCurrentUser();

        if (currentUser.getId().equals(skippedUserId)) {
            throw new BadRequestException(
                    "You cannot skip your own profile"
            );
        }

        User skippedUser = userRepository
                .findById(skippedUserId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        boolean alreadySkipped =
                skippedProfileRepository
                        .existsByUserIdAndSkippedUserId(
                                currentUser.getId(),
                                skippedUserId
                        );

        if (alreadySkipped) {
            return;
        }

        SkippedProfile skippedProfile =
                new SkippedProfile(
                        currentUser,
                        skippedUser
                );

        skippedProfileRepository.save(skippedProfile);
    }

    public boolean isSkipped(
            Long userId,
            Long candidateId
    ) {
        return skippedProfileRepository
                .existsByUserIdAndSkippedUserId(
                        userId,
                        candidateId
                );
    }

    @Transactional
    public void removeSkip(Long skippedUserId) {

        User currentUser =
                currentUserService.getCurrentUser();

        skippedProfileRepository
                .deleteByUserIdAndSkippedUserId(
                        currentUser.getId(),
                        skippedUserId
                );
    }
}