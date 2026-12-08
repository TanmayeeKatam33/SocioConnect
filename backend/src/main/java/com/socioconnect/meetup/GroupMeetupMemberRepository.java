package com.socioconnect.meetup;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
public interface GroupMeetupMemberRepository extends JpaRepository<GroupMeetupMember,Long> {
 Optional<GroupMeetupMember> findByGroupMeetupIdAndUserId(Long groupId, Long userId);
 List<GroupMeetupMember> findByGroupMeetupId(Long groupId);
 List<GroupMeetupMember> findByGroupMeetupIdAndStatus(Long groupId, GroupMeetupMemberStatus status);
 boolean existsByGroupMeetupIdAndUserIdAndStatus(Long groupId, Long userId, GroupMeetupMemberStatus status);
 @EntityGraph(attributePaths={"user"})
 @Query("select m from GroupMeetupMember m where m.groupMeetup.id=:groupId order by m.requestedAt")
 List<GroupMeetupMember> findMembersWithUsers(@Param("groupId") Long groupId);
}
