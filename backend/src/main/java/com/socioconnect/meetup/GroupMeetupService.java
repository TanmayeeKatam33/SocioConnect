package com.socioconnect.meetup;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.*;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.safety.SafetyService;
import com.socioconnect.user.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class GroupMeetupService {
 private final GroupMeetupRepository groups;
 private final GroupMeetupMemberRepository members;
 private final UserRepository users;
 private final MatchRepository matches;
 private final SafetyService safety;
 private final CurrentUserService current;
 public GroupMeetupService(GroupMeetupRepository groups, GroupMeetupMemberRepository members, UserRepository users,
   MatchRepository matches, SafetyService safety, CurrentUserService current){
  this.groups=groups; this.members=members; this.users=users; this.matches=matches; this.safety=safety; this.current=current;
 }
 @Transactional
 public GroupMeetupDtos.Response create(GroupMeetupDtos.CreateRequest req){
  User creator=current.getCurrentUser();
  if(req==null || blank(req.title()) || blank(req.location())) throw new BadRequestException("Title and location are required.");
  if(req.title().trim().length()>120 || req.location().trim().length()>255 || (req.description()!=null && req.description().length()>500))
   throw new BadRequestException("Please shorten the meetup details.");
  LocalDateTime dt=parse(req.meetupDate(),req.meetupTime());
  if(!dt.isAfter(LocalDateTime.now())) throw new BadRequestException("Choose a future date and time.");
  int limit=req.maxParticipants()==null?8:req.maxParticipants();
  if(limit<2 || limit>30) throw new BadRequestException("Participant limit must be between 2 and 30.");
  if(!safety.hasEmergencyContact(creator.getId())) throw new BadRequestException("EMERGENCY_CONTACT_REQUIRED: Add an emergency contact before creating a group meetup.");
  GroupMeetup g=new GroupMeetup(); g.setCreator(creator); g.setTitle(req.title().trim()); g.setDescription(clean(req.description()));
  g.setLocation(req.location().trim()); g.setMeetupDatetime(dt); g.setMaxParticipants(limit); g=groups.save(g);
  GroupMeetupMember owner=new GroupMeetupMember(); owner.setGroupMeetup(g); owner.setUser(creator); owner.setStatus(GroupMeetupMemberStatus.APPROVED); members.save(owner);
  return response(g,creator);
 }
 @Transactional(readOnly=true)
 public List<GroupMeetupDtos.Response> discover(){
  User me=current.getCurrentUser();
  return groups.findOpenUpcoming().stream()
   .filter(g->!g.getCreator().getId().equals(me.getId()))
   .filter(g->matches.areMatched(me.getId(),g.getCreator().getId()))
   .filter(g->!safety.isBlockedEitherDirection(me.getId(),g.getCreator().getId()))
   .map(g->response(g,me)).toList();
 }
 @Transactional(readOnly=true)
 public List<GroupMeetupDtos.Response> mine(){
  User me=current.getCurrentUser();
  Set<Long> ids=new HashSet<>();
  return groups.findAll().stream()
   .filter(g->g.getCreator().getId().equals(me.getId()) || members.findByGroupMeetupIdAndUserId(g.getId(),me.getId()).isPresent())
   .sorted(Comparator.comparing(GroupMeetup::getMeetupDatetime).reversed())
   .map(g->response(g,me)).toList();
 }
 @Transactional
 public GroupMeetupDtos.Response request(Long groupId){
  User me=current.getCurrentUser(); GroupMeetup g=get(groupId);
  if(g.getStatus()!=GroupMeetupStatus.OPEN || !g.getMeetupDatetime().isAfter(LocalDateTime.now())) throw new BadRequestException("This group meetup is no longer open.");
  if(g.getCreator().getId().equals(me.getId())) throw new BadRequestException("You created this group meetup.");
  if(!matches.areMatched(me.getId(),g.getCreator().getId())) throw new ForbiddenException("Only accepted matches can request to join.");
  if(safety.isBlockedEitherDirection(me.getId(),g.getCreator().getId())) throw new ForbiddenException("You cannot join this group meetup.");
  if(!safety.hasEmergencyContact(me.getId())) throw new BadRequestException("EMERGENCY_CONTACT_REQUIRED: Add an emergency contact before requesting to join.");
  long count=members.findByGroupMeetupIdAndStatus(groupId,GroupMeetupMemberStatus.APPROVED).size();
  if(count>=g.getMaxParticipants()) throw new BadRequestException("This group meetup is full.");
  GroupMeetupMember m=members.findByGroupMeetupIdAndUserId(groupId,me.getId()).orElse(null);
  if(m!=null && m.getStatus()==GroupMeetupMemberStatus.APPROVED) throw new BadRequestException("You are already a participant.");
  if(m!=null && m.getStatus()==GroupMeetupMemberStatus.REQUESTED) throw new BadRequestException("Your join request is already pending.");
  if(m==null){m=new GroupMeetupMember();m.setGroupMeetup(g);m.setUser(me);}
  m.setStatus(GroupMeetupMemberStatus.REQUESTED);m.setRespondedAt(null);members.save(m);
  return response(g,me);
 }
 @Transactional
 public GroupMeetupDtos.Response decide(Long groupId,Long userId,boolean approve){
  User me=current.getCurrentUser(); GroupMeetup g=get(groupId);
  if(!g.getCreator().getId().equals(me.getId())) throw new ForbiddenException("Only the creator can manage join requests.");
  GroupMeetupMember m=members.findByGroupMeetupIdAndUserId(groupId,userId).orElseThrow(()->new ResourceNotFoundException("Join request not found."));
  if(m.getStatus()!=GroupMeetupMemberStatus.REQUESTED) throw new BadRequestException("This request has already been processed.");
  if(approve){
   if(g.getStatus()!=GroupMeetupStatus.OPEN || !g.getMeetupDatetime().isAfter(LocalDateTime.now())) throw new BadRequestException("This meetup is no longer open.");
   if(safety.isBlockedEitherDirection(me.getId(),userId) || !matches.areMatched(me.getId(),userId)) throw new ForbiddenException("This user is no longer eligible to join.");
   if(members.findByGroupMeetupIdAndStatus(groupId,GroupMeetupMemberStatus.APPROVED).size()>=g.getMaxParticipants()) throw new BadRequestException("This group meetup is full.");
   m.setStatus(GroupMeetupMemberStatus.APPROVED);
  } else m.setStatus(GroupMeetupMemberStatus.DECLINED);
  m.setRespondedAt(LocalDateTime.now());members.save(m);return response(g,me);
 }
 @Transactional
 public GroupMeetupDtos.Response cancel(Long groupId){
  User me=current.getCurrentUser();GroupMeetup g=get(groupId);
  if(!g.getCreator().getId().equals(me.getId())) throw new ForbiddenException("Only the creator can cancel this group meetup.");
  if(g.getStatus()!=GroupMeetupStatus.OPEN) throw new BadRequestException("This group meetup is already closed.");
  g.setStatus(GroupMeetupStatus.CANCELLED);return response(g,me);
 }
 private GroupMeetup get(Long id){return groups.findById(id).orElseThrow(()->new ResourceNotFoundException("Group meetup not found."));}
 private boolean blank(String s){return s==null||s.isBlank();}
 private String clean(String s){return s==null||s.isBlank()?null:s.trim();}
 private LocalDateTime parse(String d,String t){try{return LocalDateTime.of(LocalDate.parse(d),LocalTime.parse(t));}catch(Exception e){throw new BadRequestException("Enter a valid meetup date and time.");}}
 private GroupMeetupDtos.Response response(GroupMeetup g,User me){
  List<GroupMeetupMember> all=members.findMembersWithUsers(g.getId());
  List<GroupMeetupDtos.Person> approved=all.stream().filter(m->m.getStatus()==GroupMeetupMemberStatus.APPROVED)
   .map(m->person(m.getUser(),m.getStatus())).toList();
  boolean owner=g.getCreator().getId().equals(me.getId());
  List<GroupMeetupDtos.Person> requests=owner?all.stream().filter(m->m.getStatus()==GroupMeetupMemberStatus.REQUESTED).map(m->person(m.getUser(),m.getStatus())).toList():List.of();
  GroupMeetupMember mine=all.stream().filter(m->m.getUser().getId().equals(me.getId())).findFirst().orElse(null);
  return new GroupMeetupDtos.Response(g.getId(),g.getTitle(),g.getDescription(),g.getLocation(),g.getMeetupDatetime(),
   g.getMaxParticipants(),approved.size(),g.getStatus().name(),owner,mine==null?null:mine.getStatus().name(),
   person(g.getCreator(),null),approved,requests,g.getCreatedAt());
 }
 private GroupMeetupDtos.Person person(User u,GroupMeetupMemberStatus status){return new GroupMeetupDtos.Person(u.getId(),u.getFullName(),u.getProfileImageUrl(),u.getCity(),status==null?null:status.name());}
}
