package com.socioconnect.connection;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.match.MatchService;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;
    private final MatchService matchService;
    private final UserBlockRepository userBlockRepository;

    public ConnectionService(
            ConnectionRepository connectionRepository,
            UserRepository userRepository,
            CurrentUserService currentUserService,
            MatchService matchService,
            UserBlockRepository userBlockRepository
    ) {
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
        this.matchService = matchService;
        this.userBlockRepository = userBlockRepository;
    }

    @Transactional
    public ConnectionDtos.StatusResponse sendRequest(
            Long receiverId
    ) {

        User sender =
                currentUserService.getCurrentUser();

        if (sender.getId().equals(receiverId)) {
            throw new BadRequestException(
                    "You cannot send a connection request to yourself"
            );
        }

        User receiver =
                userRepository.findById(receiverId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "User not found"
                                )
                        );

        if (userBlockRepository.isBlockedEitherDirection(sender.getId(), receiver.getId())) {
            throw new ForbiddenException(
                    "You cannot send a connection request to this user"
            );
        }

        /*
         * Prevent duplicate connection requests
         * in either direction.
         */
        boolean requestExists =
                connectionRepository
                        .existsBySenderIdAndReceiverIdOrSenderIdAndReceiverId(
                                sender.getId(),
                                receiverId,
                                receiverId,
                                sender.getId()
                        );

        if (requestExists) {
            throw new BadRequestException(
                    "A connection request already exists between these users"
            );
        }

        /*
         * They might already be matched.
         */
        if (matchService.areMatched(
                sender.getId(),
                receiver.getId()
        )) {
            throw new BadRequestException(
                    "You are already matched with this user"
            );
        }

        ConnectionRequest request =
                new ConnectionRequest(
                        sender,
                        receiver
                );

        connectionRepository.save(request);

        return new ConnectionDtos.StatusResponse(
                "Connection request sent successfully",
                ConnectionStatus.PENDING
        );
    }

    public List<ConnectionDtos.ConnectionResponse>
    getReceivedRequests() {

        User currentUser =
                currentUserService.getCurrentUser();

        return connectionRepository
                .findByReceiverIdAndStatus(
                        currentUser.getId(),
                        ConnectionStatus.PENDING
                )
                .stream()
                .filter(req -> !userBlockRepository.isBlockedEitherDirection(
                        req.getSender().getId(),
                        req.getReceiver().getId()
                ))
                .map(
                        ConnectionDtos::fromReceivedRequest
                )
                .toList();
    }

    public List<ConnectionDtos.ConnectionResponse>
    getSentRequests() {

        User currentUser =
                currentUserService.getCurrentUser();

        return connectionRepository
                .findBySenderIdAndStatus(
                        currentUser.getId(),
                        ConnectionStatus.PENDING
                )
                .stream()
                .filter(req -> !userBlockRepository.isBlockedEitherDirection(
                        req.getSender().getId(),
                        req.getReceiver().getId()
                ))
                .map(
                        ConnectionDtos::fromSentRequest
                )
                .toList();
    }

    @Transactional
    public ConnectionDtos.StatusResponse acceptRequest(
            Long requestId
    ) {

        User currentUser =
                currentUserService.getCurrentUser();

        ConnectionRequest request =
                getRequest(requestId);

        /*
         * Only the receiver can accept.
         */
        if (!request
                .getReceiver()
                .getId()
                .equals(currentUser.getId())) {

            throw new ForbiddenException(
                    "You cannot accept this connection request"
            );
        }

        /*
         * Request must still be pending.
         */
        if (request.getStatus()
                != ConnectionStatus.PENDING) {

            throw new BadRequestException(
                    "This connection request has already been processed"
            );
        }

        if (userBlockRepository.isBlockedEitherDirection(
                request.getSender().getId(),
                request.getReceiver().getId()
        )) {
            throw new ForbiddenException(
                    "Cannot accept connection request due to a user block"
            );
        }

        /*
         * Mark request as accepted.
         */
        request.setStatus(
                ConnectionStatus.ACCEPTED
        );

        request.setRespondedAt(
                LocalDateTime.now()
        );

        connectionRepository.save(request);

        /*
         * IMPORTANT:
         *
         * Create the actual Match.
         *
         * This was missing in the old code.
         */
        matchService.createMatch(
                request.getSender(),
                request.getReceiver()
        );

        return new ConnectionDtos.StatusResponse(
                "Connection request accepted",
                ConnectionStatus.ACCEPTED
        );
    }

    @Transactional
    public ConnectionDtos.StatusResponse rejectRequest(
            Long requestId
    ) {

        User currentUser =
                currentUserService.getCurrentUser();

        ConnectionRequest request =
                getRequest(requestId);

        /*
         * Only receiver can reject.
         */
        if (!request
                .getReceiver()
                .getId()
                .equals(currentUser.getId())) {

            throw new ForbiddenException(
                    "You cannot reject this connection request"
            );
        }

        /*
         * Request must still be pending.
         */
        if (request.getStatus()
                != ConnectionStatus.PENDING) {

            throw new BadRequestException(
                    "This connection request has already been processed"
            );
        }

        request.setStatus(
                ConnectionStatus.REJECTED
        );

        request.setRespondedAt(
                LocalDateTime.now()
        );

        connectionRepository.save(request);

        return new ConnectionDtos.StatusResponse(
                "Connection request rejected",
                ConnectionStatus.REJECTED
        );
    }

    private ConnectionRequest getRequest(
            Long requestId
    ) {

        return connectionRepository
                .findById(requestId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Connection request not found"
                        )
                );
    }
}