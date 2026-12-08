package com.socioconnect.meetup;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetupRepository extends JpaRepository<Meetup, Long> {

    @EntityGraph(attributePaths = {"proposer", "recipient"})
    @Query("SELECT m FROM Meetup m WHERE m.proposer.id = :userId OR m.recipient.id = :userId ORDER BY m.meetupDatetime DESC")
    List<Meetup> findAllForUser(@Param("userId") Long userId);

    @EntityGraph(attributePaths = {"proposer", "recipient"})
    @Query("""
            SELECT m FROM Meetup m
            WHERE (m.proposer.id = :user1Id AND m.recipient.id = :user2Id)
               OR (m.proposer.id = :user2Id AND m.recipient.id = :user1Id)
            ORDER BY m.meetupDatetime DESC
            """)
    List<Meetup> findBetweenUsers(@Param("user1Id") Long user1Id, @Param("user2Id") Long user2Id);
}
