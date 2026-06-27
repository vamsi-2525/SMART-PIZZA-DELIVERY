package com.smartpizza.repository;

import com.smartpizza.entity.DeliveryTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface DeliveryTrackingRepository extends JpaRepository<DeliveryTracking, Long> {
    Optional<DeliveryTracking> findByOrderId(Long orderId);
    List<DeliveryTracking> findByAgentId(Long agentId);

    @Query(value =
        "SELECT u.name, COUNT(dt.id) as deliveries, " +
        "AVG(EXTRACT(EPOCH FROM (dt.delivered_at - dt.assigned_at))/60) as avg_minutes " +
        "FROM delivery_tracking dt JOIN users u ON dt.agent_id = u.id " +
        "WHERE dt.delivered_at IS NOT NULL " +
        "GROUP BY u.name ORDER BY avg_minutes", nativeQuery = true)
    List<Object[]> agentPerformance();
}
