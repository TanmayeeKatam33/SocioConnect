package com.socioconnect.meetup;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
public interface GroupMeetupRepository extends JpaRepository<GroupMeetup,Long> {
 @EntityGraph(attributePaths={"creator"})
 @Query("select g from GroupMeetup g where g.status = com.socioconnect.meetup.GroupMeetupStatus.OPEN and g.meetupDatetime > CURRENT_TIMESTAMP order by g.meetupDatetime")
 List<GroupMeetup> findOpenUpcoming();
 @EntityGraph(attributePaths={"creator"})
 @Query("select g from GroupMeetup g where g.creator.id=:userId order by g.meetupDatetime desc")
 List<GroupMeetup> findCreatedBy(@Param("userId") Long userId);
}
