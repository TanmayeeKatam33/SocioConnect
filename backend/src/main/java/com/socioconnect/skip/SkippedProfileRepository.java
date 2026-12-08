package com.socioconnect.skip;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkippedProfileRepository
        extends JpaRepository<SkippedProfile, Long> {

    boolean existsByUserIdAndSkippedUserId(
            Long userId,
            Long skippedUserId
    );

    List<SkippedProfile> findByUserId(Long userId);

    void deleteByUserIdAndSkippedUserId(
            Long userId,
            Long skippedUserId
    );
}