package com.socioconnect.skip;

import com.socioconnect.user.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "skipped_profiles",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"user_id", "skipped_user_id"}
                )
        }
)
public class SkippedProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "skipped_user_id",
            nullable = false
    )
    private User skippedUser;

    @Column(
            name = "created_at",
            nullable = false,
            insertable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    public SkippedProfile() {
    }

    public SkippedProfile(
            User user,
            User skippedUser
    ) {
        this.user = user;
        this.skippedUser = skippedUser;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public User getSkippedUser() {
        return skippedUser;
    }

    public void setSkippedUser(User skippedUser) {
        this.skippedUser = skippedUser;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}