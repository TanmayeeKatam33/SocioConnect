package com.socioconnect.message;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final CurrentUserService currentUserService;
    private final UserBlockRepository userBlockRepository;

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            CurrentUserService currentUserService,
            UserBlockRepository userBlockRepository
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.currentUserService = currentUserService;
        this.userBlockRepository = userBlockRepository;
    }

    @Transactional
    public MessageDtos.MessageResponse sendMessage(
            Long receiverId,
            MessageDtos.SendMessageRequest request
    ) {

        User sender = currentUserService.getCurrentUser();

        if (sender.getId().equals(receiverId)) {
            throw new BadRequestException(
                    "You cannot send a message to yourself"
            );
        }

        if (request.message() == null
                || request.message().isBlank()) {
            throw new BadRequestException(
                    "Message cannot be empty"
            );
        }

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        if (userBlockRepository.isBlockedEitherDirection(
                sender.getId(),
                receiver.getId()
        )) {
            throw new ForbiddenException(
                    "Messaging is unavailable because one of you has blocked the other"
            );
        }

        if (!matchRepository.areMatched(
                sender.getId(),
                receiver.getId()
        )) {
            throw new ForbiddenException(
                    "You can only message accepted matches"
            );
        }

        Message message = new Message(
                sender,
                receiver,
                request.message().trim()
        );

        Message savedMessage =
                messageRepository.save(message);

        return MessageDtos.fromMessage(
                savedMessage,
                sender.getId()
        );
    }

    @Transactional
    public List<MessageDtos.MessageResponse> getConversation(
            Long companionId
    ) {

        User currentUser =
                currentUserService.getCurrentUser();

        if (currentUser.getId().equals(companionId)) {
            throw new BadRequestException(
                    "Invalid conversation"
            );
        }

        User companion = userRepository.findById(companionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        if (userBlockRepository.isBlockedEitherDirection(
                currentUser.getId(),
                companion.getId()
        )) {
            throw new ForbiddenException(
                    "Conversation is unavailable because one of you has blocked the other"
            );
        }

        if (!matchRepository.areMatched(
                currentUser.getId(),
                companion.getId()
        )) {
            throw new ForbiddenException(
                    "You can only view conversations with accepted matches"
            );
        }

        List<Message> messages =
                messageRepository
                        .findBySenderIdAndReceiverIdOrSenderIdAndReceiverIdOrderBySentAtAsc(
                                currentUser.getId(),
                                companionId,
                                companionId,
                                currentUser.getId()
                        );

        for (Message message : messages) {
            if (message.getReceiver()
                    .getId()
                    .equals(currentUser.getId())
                    && message.getReadAt() == null) {

                message.setReadAt(LocalDateTime.now());
            }
        }

        messageRepository.saveAll(messages);

        return messages.stream()
                .map(message ->
                        MessageDtos.fromMessage(
                                message,
                                currentUser.getId()
                        )
                )
                .toList();
    }

    public long getUnreadCount() {

        User currentUser =
                currentUserService.getCurrentUser();

        return messageRepository
                .countByReceiverIdAndReadAtIsNull(
                        currentUser.getId()
                );
    }
}