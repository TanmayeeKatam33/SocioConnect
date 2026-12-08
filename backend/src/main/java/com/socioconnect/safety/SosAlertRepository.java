package com.socioconnect.safety;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SosAlertRepository extends JpaRepository<SosAlert, Long> {
    List<SosAlert> findByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(Long meetupId, Long userId);
    Optional<SosAlert> findFirstByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(Long meetupId, Long userId);
    Optional<SosAlert> findFirstByTriggeredByUserIdAndMeetupIdIsNullOrderByCreatedAtDesc(Long userId);
}
