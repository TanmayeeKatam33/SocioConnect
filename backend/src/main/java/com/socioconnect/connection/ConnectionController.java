package com.socioconnect.connection;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(
            ConnectionService connectionService
    ) {
        this.connectionService = connectionService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<ConnectionDtos.StatusResponse> sendRequest(
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(
                connectionService.sendRequest(userId)
        );
    }

    @GetMapping("/received")
    public ResponseEntity<List<ConnectionDtos.ConnectionResponse>>
    getReceivedRequests() {

        return ResponseEntity.ok(
                connectionService.getReceivedRequests()
        );
    }

    @GetMapping("/sent")
    public ResponseEntity<List<ConnectionDtos.ConnectionResponse>>
    getSentRequests() {

        return ResponseEntity.ok(
                connectionService.getSentRequests()
        );
    }

    @PostMapping("/{requestId}/accept")
    public ResponseEntity<ConnectionDtos.StatusResponse> acceptRequest(
            @PathVariable Long requestId
    ) {
        return ResponseEntity.ok(
                connectionService.acceptRequest(requestId)
        );
    }

    @PostMapping("/{requestId}/reject")
    public ResponseEntity<ConnectionDtos.StatusResponse> rejectRequest(
            @PathVariable Long requestId
    ) {
        return ResponseEntity.ok(
                connectionService.rejectRequest(requestId)
        );
    }
}