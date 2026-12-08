package com.socioconnect.meetup;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetupFeedbackRepository extends JpaRepository<MeetupFeedback, Long> {

    boolean existsByMeetupIdAndReviewerId(Long meetupId, Long reviewerId);

    List<MeetupFeedback> findByReviewedUserIdOrderByCreatedAtDesc(Long reviewedUserId);

    List<MeetupFeedback> findByMeetupId(Long meetupId);
}
