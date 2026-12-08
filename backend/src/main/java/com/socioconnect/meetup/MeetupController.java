package com.socioconnect.meetup;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meetups")
public class MeetupController {

    private final MeetupService meetupService;

    public MeetupController(MeetupService meetupService) {
        this.meetupService = meetupService;
    }

    @GetMapping
    public ResponseEntity<List<MeetupDtos.MeetupResponse>> getMyMeetups() {
        return ResponseEntity.ok(meetupService.getMyMeetups());
    }

    @GetMapping("/with/{companionId}")
    public ResponseEntity<List<MeetupDtos.MeetupResponse>> getMeetupsWithCompanion(
            @PathVariable Long companionId
    ) {
        return ResponseEntity.ok(meetupService.getMeetupsWithCompanion(companionId));
    }

    @PostMapping("/with/{companionId}")
    public ResponseEntity<MeetupDtos.MeetupResponse> proposeMeetup(
            @PathVariable Long companionId,
            @RequestBody MeetupDtos.CreateMeetupRequest request
    ) {
        return ResponseEntity.ok(meetupService.proposeMeetup(companionId, request));
    }

    @PostMapping("/{meetupId}/accept")
    public ResponseEntity<MeetupDtos.MeetupResponse> acceptMeetup(@PathVariable Long meetupId) {
        return ResponseEntity.ok(meetupService.acceptMeetup(meetupId));
    }

    @PostMapping("/{meetupId}/decline")
    public ResponseEntity<MeetupDtos.MeetupResponse> declineMeetup(@PathVariable Long meetupId) {
        return ResponseEntity.ok(meetupService.declineMeetup(meetupId));
    }

    @PostMapping("/{meetupId}/cancel")
    public ResponseEntity<MeetupDtos.MeetupResponse> cancelMeetup(@PathVariable Long meetupId) {
        return ResponseEntity.ok(meetupService.cancelMeetup(meetupId));
    }

    @PostMapping("/{meetupId}/feedback")
    public ResponseEntity<MeetupDtos.MeetupFeedbackResponse> submitFeedback(
            @PathVariable Long meetupId,
            @RequestBody MeetupDtos.MeetupFeedbackRequest request
    ) {
        return ResponseEntity.ok(meetupService.submitFeedback(meetupId, request));
    }
}
