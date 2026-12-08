package com.socioconnect.message;

import java.time.LocalDateTime;

public final class MessageDtos {

    private MessageDtos() {
    }

    public record SendMessageRequest(
            String message
    ) {
    }

    public record MessageResponse(
            Long id,
            Long senderId,
            Long receiverId,
            String message,
            LocalDateTime sentAt,
            LocalDateTime readAt,
            boolean mine
    ) {
    }

    public static MessageResponse fromMessage(
            Message message,
            Long currentUserId
    ) {
        return new MessageResponse(
                message.getId(),
                message.getSender().getId(),
                message.getReceiver().getId(),
                message.getBody(),
                message.getSentAt(),
                message.getReadAt(),
                message.getSender()
                        .getId()
                        .equals(currentUserId)
        );
    }
}