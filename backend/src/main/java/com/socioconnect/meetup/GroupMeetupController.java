package com.socioconnect.meetup;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/group-meetups")
public class GroupMeetupController {
 private final GroupMeetupService service;
 public GroupMeetupController(GroupMeetupService service){this.service=service;}
 @GetMapping("/discover") public ResponseEntity<List<GroupMeetupDtos.Response>> discover(){return ResponseEntity.ok(service.discover());}
 @GetMapping("/mine") public ResponseEntity<List<GroupMeetupDtos.Response>> mine(){return ResponseEntity.ok(service.mine());}
 @PostMapping public ResponseEntity<GroupMeetupDtos.Response> create(@RequestBody GroupMeetupDtos.CreateRequest req){return ResponseEntity.ok(service.create(req));}
 @PostMapping("/{id}/request") public ResponseEntity<GroupMeetupDtos.Response> request(@PathVariable Long id){return ResponseEntity.ok(service.request(id));}
 @PostMapping("/{id}/requests/{userId}/approve") public ResponseEntity<GroupMeetupDtos.Response> approve(@PathVariable Long id,@PathVariable Long userId){return ResponseEntity.ok(service.decide(id,userId,true));}
 @PostMapping("/{id}/requests/{userId}/decline") public ResponseEntity<GroupMeetupDtos.Response> decline(@PathVariable Long id,@PathVariable Long userId){return ResponseEntity.ok(service.decide(id,userId,false));}
 @PostMapping("/{id}/cancel") public ResponseEntity<GroupMeetupDtos.Response> cancel(@PathVariable Long id){return ResponseEntity.ok(service.cancel(id));}
}
