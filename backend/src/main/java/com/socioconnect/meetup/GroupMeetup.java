package com.socioconnect.meetup;

import com.socioconnect.user.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "group_meetups")
public class GroupMeetup {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator;
    @Column(nullable = false, length = 120)
    private String title;
    @Column(length = 500)
    private String description;
    @Column(nullable = false, length = 255)
    private String location;
    @Column(name = "meetup_datetime", nullable = false)
    private LocalDateTime meetupDatetime;
    @Column(name = "max_participants", nullable = false)
    private Integer maxParticipants;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private GroupMeetupStatus status = GroupMeetupStatus.OPEN;
    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;
    public Long getId(){return id;}
    public User getCreator(){return creator;}
    public void setCreator(User v){creator=v;}
    public String getTitle(){return title;}
    public void setTitle(String v){title=v;}
    public String getDescription(){return description;}
    public void setDescription(String v){description=v;}
    public String getLocation(){return location;}
    public void setLocation(String v){location=v;}
    public LocalDateTime getMeetupDatetime(){return meetupDatetime;}
    public void setMeetupDatetime(LocalDateTime v){meetupDatetime=v;}
    public Integer getMaxParticipants(){return maxParticipants;}
    public void setMaxParticipants(Integer v){maxParticipants=v;}
    public GroupMeetupStatus getStatus(){return status;}
    public void setStatus(GroupMeetupStatus v){status=v;}
    public LocalDateTime getCreatedAt(){return createdAt;}
}
