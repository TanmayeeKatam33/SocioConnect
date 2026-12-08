package com.socioconnect.safety;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserBlockRepository extends JpaRepository<UserBlock, Long> {

    boolean existsByBlockerIdAndBlockedId(Long blockerId, Long blockedId);

    default boolean isBlockedEitherDirection(Long userAId, Long userBId) {
        return existsByBlockerIdAndBlockedId(userAId, userBId)
                || existsByBlockerIdAndBlockedId(userBId, userAId);
    }

    List<UserBlock> findByBlockerIdOrderByCreatedAtDesc(Long blockerId);

    void deleteByBlockerIdAndBlockedId(Long blockerId, Long blockedId);
}
