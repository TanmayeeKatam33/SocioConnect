package com.socioconnect.meetup;

import com.socioconnect.user.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="group_meetup_members",
       uniqueConstraints=@UniqueConstraint(name="uq_group_meetup_member", columnNames={"group_meetup_id","user_id"}))
public class GroupMeetupMember {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    @JoinColumn(name="group_meetup_id", nullable=false)
    private GroupMeetup groupMeetup;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    @JoinColumn(name="user_id", nullable=false)
    private User user;
    @Enumerated(EnumType.STRING)
    @Column(nullable=false, length=20)
    private GroupMeetupMemberStatus status;
    @Column(name="requested_at", nullable=false, insertable=false, updatable=false)
    private LocalDateTime requestedAt;
    @Column(name="responded_at")
    private LocalDateTime respondedAt;
    public Long getId(){return id;}
    public GroupMeetup getGroupMeetup(){return groupMeetup;}
    public void setGroupMeetup(GroupMeetup v){groupMeetup=v;}
    public User getUser(){return user;}
    public void setUser(User v){user=v;}
    public GroupMeetupMemberStatus getStatus(){return status;}
    public void setStatus(GroupMeetupMemberStatus v){status=v;}
    public LocalDateTime getRequestedAt(){return requestedAt;}
    public LocalDateTime getRespondedAt(){return respondedAt;}
    public void setRespondedAt(LocalDateTime v){respondedAt=v;}
}
