package com.socioconnect.message;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(
            MessageService messageService
    ) {
        this.messageService = messageService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<MessageDtos.MessageResponse>> getConversation(
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(
                messageService.getConversation(userId)
        );
    }

    @PostMapping("/{userId}")
    public ResponseEntity<MessageDtos.MessageResponse> sendMessage(
            @PathVariable Long userId,
            @RequestBody MessageDtos.SendMessageRequest request
    ) {
        return ResponseEntity.ok(
                messageService.sendMessage(
                        userId,
                        request
                )
        );
    }

    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {

        return ResponseEntity.ok(
                Map.of(
                        "count",
                        messageService.getUnreadCount()
                )
        );
    }
}