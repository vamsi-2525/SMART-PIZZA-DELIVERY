package com.smartpizza.repository;

import com.smartpizza.entity.Order;
import com.smartpizza.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    Page<Order> findByStatusOrderByCreatedAtDesc(Order.Status status, Pageable pageable);
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("SELECT SUM(o.total) FROM Order o WHERE o.status = 'DELIVERED' AND o.createdAt >= :from")
    BigDecimal sumRevenueFrom(@Param("from") LocalDateTime from);

    @Query(
            value = """
        SELECT COUNT(*)
        FROM orders
        WHERE status = 'DELIVERED'
        AND DATE(created_at) = CURRENT_DATE
    """,
            nativeQuery = true
    )
    long countDeliveredToday();
    @Query("SELECT o.status, COUNT(o) FROM Order o GROUP BY o.status")
    List<Object[]> countByStatus();

    @Query(value =
        "SELECT DATE(created_at) as day, SUM(total) as revenue, COUNT(*) as order_count " +
        "FROM orders WHERE status='DELIVERED' AND created_at >= :from " +
        "GROUP BY DATE(created_at) ORDER BY day", nativeQuery = true)
    List<Object[]> dailyRevenue(@Param("from") LocalDateTime from);
}
