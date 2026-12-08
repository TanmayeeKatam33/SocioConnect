
package com.socioconnect.connection;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionRepository
        extends JpaRepository<ConnectionRequest, Long> {

    boolean existsBySenderIdAndReceiverId(
            Long senderId,
            Long receiverId
    );

    boolean existsBySenderIdAndReceiverIdAndStatus(
            Long senderId,
            Long receiverId,
            ConnectionStatus status
    );

    Optional<ConnectionRequest> findBySenderIdAndReceiverId(
            Long senderId,
            Long receiverId
    );

    @EntityGraph(attributePaths = {
            "sender",
            "receiver",
            "sender.interests",
            "receiver.interests"
    })
    List<ConnectionRequest> findByReceiverIdAndStatus(
            @Param("receiverId") Long receiverId,
            @Param("status") ConnectionStatus status
    );

    @EntityGraph(attributePaths = {
            "sender",
            "receiver",
            "sender.interests",
            "receiver.interests"
    })
    List<ConnectionRequest> findBySenderIdAndStatus(
            @Param("senderId") Long senderId,
            @Param("status") ConnectionStatus status
    );

    boolean existsBySenderIdAndReceiverIdOrSenderIdAndReceiverId(
            Long senderId1,
            Long receiverId1,
            Long senderId2,
            Long receiverId2
    );
}
