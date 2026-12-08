package com.socioconnect.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchRepository extends JpaRepository<Match, Long> {

    List<Match> findByUser1IdOrUser2Id(
            Long user1Id,
            Long user2Id
    );

    Optional<Match> findByUser1IdAndUser2Id(
            Long user1Id,
            Long user2Id
    );

    boolean existsByUser1IdAndUser2Id(
            Long user1Id,
            Long user2Id
    );

    default boolean areMatched(
            Long firstUserId,
            Long secondUserId
    ) {
        Long user1Id = Math.min(firstUserId, secondUserId);
        Long user2Id = Math.max(firstUserId, secondUserId);

        return existsByUser1IdAndUser2Id(
                user1Id,
                user2Id
        );
    }
}