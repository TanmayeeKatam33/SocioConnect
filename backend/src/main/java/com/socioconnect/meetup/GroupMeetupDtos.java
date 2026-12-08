package com.socioconnect.meetup;
import java.time.LocalDateTime;
import java.util.List;
public final class GroupMeetupDtos {
 private GroupMeetupDtos(){}
 public record CreateRequest(String title,String description,String location,String meetupDate,String meetupTime,Integer maxParticipants){}
 public record Person(Long userId,String fullName,String profileImageUrl,String city,String status){}
 public record Response(Long id,String title,String description,String location,LocalDateTime meetupDatetime,
   Integer maxParticipants,int approvedCount,String status,boolean createdByMe,String myStatus,
   Person creator,List<Person> participants,List<Person> joinRequests,LocalDateTime createdAt){}
}
